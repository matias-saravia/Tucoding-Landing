// Compila la demo de LomasFight: el panel real (origin/main) con una API simulada.
// Uso: node demos-src/lomasfight/build.mjs [ruta al repo Frontend-LomasFight]
// No modifica el repo de LomasFight: trabaja sobre una copia temporal.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const repo = resolve(process.argv[2] ?? join(root, "../002_LomasFight/Frontend-LomasFight"));
const out = join(root, "demo/lomasfight");
const modules = join(repo, "node_modules");
if (!existsSync(modules)) throw new Error(`Falta instalar dependencias en ${repo} (npm install)`);

const work = mkdtempSync(join(tmpdir(), "lomasfight-demo-"));
const link = join(work, "node_modules");
try {
  const tar = join(work, "src.tar");
  execFileSync("git", ["-C", repo, "archive", "--format=tar", "-o", tar, "origin/main"]);
  execFileSync("tar", ["-xf", "src.tar"], { cwd: work });
  cpSync(join(here, "overlay"), work, { recursive: true });
  rmSync(join(work, "public"), { recursive: true, force: true });
  symlinkSync(modules, link, "junction");
  execFileSync(process.execPath, [join(modules, "vite/bin/vite.js"), "build", "--config", "vite.demo.config.ts", "--outDir", out, "--emptyOutDir"], { cwd: work, stdio: "inherit" });
} finally {
  // Primero el enlace, para no seguirlo al borrar la copia
  if (existsSync(link)) rmSync(link, { recursive: false, force: true });
  rmSync(work, { recursive: true, force: true });
}
