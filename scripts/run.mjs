// Starts Next.js with the port from PORT (read from .env by `node --env-file-if-exists`).
// Next.js cannot read PORT from .env by itself, so this small wrapper passes it as -p.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const command = process.argv[2];
const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const args = [nextBin, command];
if (command === "dev" || command === "start") {
  if (!process.env.PORT) {
    console.error("Thiếu biến môi trường PORT. Hãy sao chép .env.example thành .env.");
    process.exit(1);
  }
  args.push("-p", process.env.PORT);
}

const child = spawn(process.execPath, args, { stdio: "inherit", env: process.env });
child.on("exit", (code) => process.exit(code ?? 0));
