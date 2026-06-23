import { createServer } from "node:net";
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const apiPort = Number(process.env.API_PORT ?? 8000);

function getVenvPython() {
  const candidates = [
    path.join(apiRoot, ".venv", "bin", "python"),
    path.join(apiRoot, ".venv", "Scripts", "python.exe"),
  ];

  return candidates.find((candidate) => existsSync(candidate));
}

function getSystemPython() {
  for (const command of ["python3", "python"]) {
    const result = spawnSync(command, ["--version"], { stdio: "ignore" });
    if (result.status === 0) {
      return command;
    }
  }

  console.error("Python 3.11+ is required but was not found on PATH.");
  process.exit(1);
}

function run(python, args) {
  const result = spawnSync(python, args, {
    stdio: "inherit",
    cwd: apiRoot,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function hasDependencies(python) {
  const result = spawnSync(python, ["-c", "import uvicorn, pydantic_settings"], {
    stdio: "ignore",
    cwd: apiRoot,
  });

  return result.status === 0;
}

function ensurePythonEnvironment() {
  let python = getVenvPython();

  if (python && hasDependencies(python)) {
    return python;
  }

  if (!python) {
    const systemPython = getSystemPython();
    console.log("Creating Python virtual environment in apps/api/.venv ...");
    run(systemPython, ["-m", "venv", ".venv"]);
    python = getVenvPython();

    if (!python) {
      console.error("Failed to create virtual environment.");
      process.exit(1);
    }
  }

  if (!hasDependencies(python)) {
    console.log("Installing API dependencies ...");
    run(python, ["-m", "pip", "install", "-e", ".[dev]"]);
  }

  return python;
}

async function assertPortAvailable(port) {
  const available = await new Promise((resolve) => {
    const server = createServer();

    server.unref();
    server.once("error", () => resolve(false));
    server.listen(port, "0.0.0.0", () => {
      server.close(() => resolve(true));
    });
  });

  if (!available) {
    console.error(`Port ${port} is already in use.`);
    console.error("Stop the existing API process, then retry:");
    console.error(`  fuser -k ${port}/tcp`);
    console.error("If the web app is already running, start only the API:");
    console.error("  pnpm dev:api");
    console.error("Or run the API on another port:");
    console.error(`  API_PORT=8001 pnpm dev:api`);
    process.exit(1);
  }
}

const python = ensurePythonEnvironment();

await assertPortAvailable(apiPort);

run(python, [
  "-m",
  "uvicorn",
  "app.main:app",
  "--reload",
  "--host",
  "0.0.0.0",
  "--port",
  String(apiPort),
]);
