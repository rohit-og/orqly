import { createServer } from "node:net";
import { spawnSync } from "node:child_process";

const webPort = Number(process.env.WEB_PORT ?? 3000);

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
    console.error("Stop the existing web dev server, then retry.");
    console.error("If the API is already running, start only the missing app:");
    console.error("  pnpm dev:web");
    console.error("  pnpm dev:api");
    console.error("Or run the web app on another port:");
    console.error(`  WEB_PORT=3001 pnpm dev:web`);
    process.exit(1);
  }
}

await assertPortAvailable(webPort);

const result = spawnSync("pnpm", ["exec", "next", "dev", "--port", String(webPort)], {
  stdio: "inherit",
});

process.exit(result.status ?? 1);
