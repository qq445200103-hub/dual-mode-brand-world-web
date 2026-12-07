import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workbenchSource = path.resolve(scriptDir, "..");
const visualSource = path.resolve(String(process.env.XCL_TEST_VISUAL_SOURCE || ""));
const tempPrefix = "xiaochaling-build-check-";

if (!visualSource || visualSource === path.parse(visualSource).root || !fs.existsSync(path.join(visualSource, "app"))) {
  throw new Error("必须通过 XCL_TEST_VISUAL_SOURCE 指定视觉工作台项目目录");
}

const entries = [
  "app",
  "components",
  "lib",
  "public",
  "next.config.ts",
  "postcss.config.mjs",
  "tailwind.config.ts",
  "tsconfig.json",
  "package.json",
];

function safeRemove(tempDir) {
  const resolved = path.resolve(tempDir);
  const tempRoot = `${path.resolve(os.tmpdir())}${path.sep}`;
  if (!resolved.startsWith(tempRoot) || !path.basename(resolved).startsWith(tempPrefix)) {
    throw new Error("拒绝清理未经验证的构建目录");
  }
  fs.rmSync(resolved, { force: true, recursive: true });
}

function minimalEnvironment() {
  const allowed = [
    "APPDATA",
    "COMSPEC",
    "LOCALAPPDATA",
    "PATH",
    "Path",
    "PATHEXT",
    "SYSTEMROOT",
    "SystemRoot",
    "TEMP",
    "TMP",
    "USERPROFILE",
    "WINDIR",
    "windir",
  ];
  const env = Object.fromEntries(allowed.flatMap((key) => process.env[key] ? [[key, process.env[key]]] : []));
  return { ...env, NEXT_TELEMETRY_DISABLED: "1", NODE_ENV: "production" };
}

function isolatedBuild(sourceDir, label, extraArgs = []) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), tempPrefix));
  try {
    for (const entry of entries) {
      const source = path.join(sourceDir, entry);
      if (!fs.existsSync(source)) continue;
      fs.cpSync(source, path.join(tempDir, entry), { recursive: true });
    }
    fs.symlinkSync(
      path.join(sourceDir, "node_modules"),
      path.join(tempDir, "node_modules"),
      process.platform === "win32" ? "junction" : "dir",
    );
    if (fs.existsSync(path.join(tempDir, ".env")) || fs.existsSync(path.join(tempDir, ".env.local"))) {
      throw new Error(`${label} 隔离目录中出现环境文件`);
    }
    const npmCli = String(process.env.npm_execpath || "");
    if (!npmCli || !fs.existsSync(npmCli)) throw new Error("无法定位当前 npm 命令入口");
    const result = spawnSync(process.execPath, [npmCli, "run", "build", ...extraArgs], {
      cwd: tempDir,
      env: minimalEnvironment(),
      stdio: "inherit",
      windowsHide: true,
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`${label} 生产构建失败：${result.status}`);
    console.log(`${label} 隔离生产构建通过`);
  } finally {
    safeRemove(tempDir);
  }
}

isolatedBuild(visualSource, "视觉工作台");
isolatedBuild(workbenchSource, "老板工作台");
