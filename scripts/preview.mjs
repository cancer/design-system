#!/usr/bin/env node
// catalog.html と examples/ の作例をローカル配信し、必要なら名前付きトンネルを起動する。
// usage: npm run preview

import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const REAL_ROOT = await realpath(ROOT);
const DEFAULT_PORT = 8791;
const configuredPort = process.env.PREVIEW_PORT;
const port = configuredPort === undefined ? DEFAULT_PORT : Number(configuredPort);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error("PREVIEW_PORT must be an integer between 1 and 65535.");
  process.exit(1);
}

const catalogPath = resolve(ROOT, "catalog.html");
const examplesPath = resolve(ROOT, "examples");
const realCatalogPath = resolve(REAL_ROOT, "catalog.html");
const realExamplesPath = resolve(REAL_ROOT, "examples");
const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".json", "application/json; charset=utf-8"],
]);

function isAllowedPath(filePath, catalog, examples) {
  return filePath === catalog || filePath.startsWith(`${examples}${sep}`);
}

function sendError(request, response, status, headers = {}) {
  const body = Buffer.from(status === 404 ? "Not Found\n" : "Method Not Allowed\n");
  response.writeHead(status, {
    ...headers,
    "Cache-Control": "no-store",
    "Content-Length": body.length,
    "Content-Type": "text/plain; charset=utf-8",
  });
  response.end(request.method === "HEAD" ? undefined : body);
}

async function handleRequest(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    sendError(request, response, 405, { Allow: "GET, HEAD" });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent((request.url ?? "").split("?", 1)[0]);
  } catch {
    sendError(request, response, 404);
    return;
  }

  if (pathname.includes("\0")) {
    sendError(request, response, 404);
    return;
  }

  const filePath = resolve(ROOT, `.${pathname}`);
  if (!isAllowedPath(filePath, catalogPath, examplesPath)) {
    sendError(request, response, 404);
    return;
  }

  try {
    const realFilePath = await realpath(filePath);
    if (!isAllowedPath(realFilePath, realCatalogPath, realExamplesPath)) {
      sendError(request, response, 404);
      return;
    }

    const fileStat = await stat(realFilePath);
    if (!fileStat.isFile()) {
      sendError(request, response, 404);
      return;
    }

    const body = request.method === "HEAD" ? undefined : await readFile(realFilePath);
    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Length": fileStat.size,
      "Content-Type": contentTypes.get(extname(filePath).toLowerCase()) ?? "application/octet-stream",
    });
    response.end(body);
  } catch {
    sendError(request, response, 404);
  }
}

const server = createServer((request, response) => {
  void handleRequest(request, response);
});

let tunnelProcess;
let tunnelClosed = true;
let serverClosed = false;
let shuttingDown = false;
let shutdownExitCode = 0;

function finishShutdown() {
  if (shuttingDown && serverClosed && tunnelClosed) {
    process.exitCode = shutdownExitCode;
  }
}

function shutdown(exitCode) {
  if (shuttingDown) {
    if (exitCode !== 0) shutdownExitCode = exitCode;
    return;
  }

  shuttingDown = true;
  shutdownExitCode = exitCode;

  if (server.listening) {
    server.close((error) => {
      if (error) {
        console.error(`Unable to close preview server: ${error.message}`);
        shutdownExitCode = 1;
      }
      serverClosed = true;
      finishShutdown();
    });
    server.closeAllConnections();
  } else {
    serverClosed = true;
  }

  if (tunnelProcess && !tunnelClosed) {
    if (tunnelProcess.exitCode === null && tunnelProcess.signalCode === null) {
      tunnelProcess.kill("SIGTERM");
    }
  } else {
    tunnelClosed = true;
  }

  finishShutdown();
}

server.on("error", (error) => {
  console.error(`Unable to start preview server: ${error.message}`);
  shutdown(1);
});

server.listen(port, "127.0.0.1", () => {
  const localCatalogUrl = `http://127.0.0.1:${port}/catalog.html`;
  const localExampleUrl = `http://127.0.0.1:${port}/examples/card-list-screen.html`;
  console.log(`Catalog: ${localCatalogUrl}`);
  console.log(`Example: ${localExampleUrl}`);

  if (process.env.PREVIEW_TUNNEL) {
    if (process.env.PREVIEW_HOSTNAME) {
      console.log(`Public catalog: https://${process.env.PREVIEW_HOSTNAME}/catalog.html`);
      console.log(`Public example: https://${process.env.PREVIEW_HOSTNAME}/examples/card-list-screen.html`);
    } else {
      console.log("PREVIEW_HOSTNAME is not set; public URLs are not shown.");
    }

    try {
      tunnelClosed = false;
      tunnelProcess = spawn(
        "cloudflared",
        [
          "tunnel",
          "--no-autoupdate",
          "run",
          "--url",
          `http://127.0.0.1:${port}`,
          process.env.PREVIEW_TUNNEL,
        ],
        { stdio: "inherit" },
      );
      tunnelProcess.on("error", (error) => {
        console.error(`Unable to start named tunnel: ${error.message}`);
        shutdown(1);
      });
      tunnelProcess.on("close", (code, signal) => {
        tunnelClosed = true;
        if (!shuttingDown) {
          const result = signal ? `signal ${signal}` : `exit code ${code}`;
          console.error(`Named tunnel stopped unexpectedly (${result}).`);
          shutdown(1);
        } else {
          finishShutdown();
        }
      });
    } catch (error) {
      tunnelClosed = true;
      console.error(`Unable to start named tunnel: ${error.message}`);
      shutdown(1);
    }
  }

  process.on("SIGINT", () => shutdown(0));
  process.on("SIGTERM", () => shutdown(0));
});
