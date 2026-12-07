import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const sourceWorkbenchDir = path.resolve(scriptDir, "..");
const workDir = path.join(sourceWorkbenchDir, "work");
const stateFile = path.join(workDir, "isolated-artifact-state.json");
const textPort = 35202;
const visualPort = 35301;
const visualDataPort = 35401;
const workbenchPort = 35107;
const textUrl = `http://127.0.0.1:${textPort}`;
const visualUrl = `http://127.0.0.1:${visualPort}`;
const visualDataUrl = `http://127.0.0.1:${visualDataPort}`;
const workbenchOrigin = `http://127.0.0.1:${workbenchPort}`;
const workbenchUrl = `${workbenchOrigin}/boss`;

function killTree(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return;
  try {
    if (process.platform === "win32") {
      execFileSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
    } else {
      process.kill(-pid, "SIGTERM");
    }
  } catch {
    // The process may already be stopped.
  }
}

function safeRemoveTempDir(tempDir) {
  if (!tempDir) return;
  const resolved = path.resolve(tempDir);
  const tempRoot = `${path.resolve(os.tmpdir())}${path.sep}`;
  if (!resolved.startsWith(tempRoot) || !path.basename(resolved).startsWith("xiaochaling-artifact-e2e-")) {
    throw new Error("拒绝清理未经验证的临时目录");
  }
  fs.rmSync(resolved, { recursive: true, force: true });
}

function cleanupFromState() {
  if (!fs.existsSync(stateFile)) return { cleaned: false, reason: "no_state" };
  const state = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  killTree(Number(state.workbenchPid));
  killTree(Number(state.visualPid));
  killTree(Number(state.visualDataPid));
  killTree(Number(state.textPid));
  safeRemoveTempDir(state.tempDir);
  fs.rmSync(stateFile, { force: true });
  return { cleaned: true, ports: state.ports };
}

function assertPortFree(port) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", () => reject(new Error(`隔离端口 ${port} 已被占用`)));
    server.listen(port, "127.0.0.1", () => server.close((error) => error ? reject(error) : resolve()));
  });
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const digest = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return `scrypt$${salt.toString("base64url")}$${digest.toString("base64url")}`;
}

function copyEntry(sourceDir, targetDir, relativePath) {
  const source = path.join(sourceDir, relativePath);
  if (!fs.existsSync(source)) throw new Error(`隔离运行缺少文件：${relativePath}`);
  const target = path.join(targetDir, relativePath);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const stats = fs.statSync(source);
  if (stats.isDirectory()) fs.cpSync(source, target, { recursive: true });
  else fs.copyFileSync(source, target);
}

function copyIsolatedText(sourceDir, targetDir) {
  [
    "server.js",
    path.join("lib", "security.js"),
    path.join("lib", "boss-summary.js"),
    "desktop",
    "login.html",
    "login.css",
    "login.js",
    "customer-service.html",
    "customer-service.css",
    "customer-service.js",
    "assets",
  ].forEach((entry) => copyEntry(sourceDir, targetDir, entry));
  assert.equal(fs.existsSync(path.join(targetDir, ".env")), false, "隔离文字服务不得包含 .env");
}

function copyIsolatedWorkbench(targetDir) {
  [
    "app",
    "components",
    "lib",
    "public",
    "next.config.ts",
    "postcss.config.mjs",
    "tailwind.config.ts",
    "tsconfig.json",
    "package.json",
  ].forEach((entry) => copyEntry(sourceWorkbenchDir, targetDir, entry));
  const sourceModules = path.join(sourceWorkbenchDir, "node_modules");
  const targetModules = path.join(targetDir, "node_modules");
  fs.symlinkSync(sourceModules, targetModules, process.platform === "win32" ? "junction" : "dir");
  assert.equal(fs.existsSync(path.join(targetDir, ".env.local")), false, "隔离老板工作台不得包含 .env.local");
}

function copyIsolatedVisual(sourceDir, targetDir) {
  [
    "app",
    "components",
    "lib",
    "public",
    "next.config.ts",
    "postcss.config.mjs",
    "tailwind.config.ts",
    "tsconfig.json",
    "package.json",
  ].forEach((entry) => copyEntry(sourceDir, targetDir, entry));
  const sourceModules = path.join(sourceDir, "node_modules");
  const targetModules = path.join(targetDir, "node_modules");
  fs.symlinkSync(sourceModules, targetModules, process.platform === "win32" ? "junction" : "dir");
  assert.equal(fs.existsSync(path.join(targetDir, ".env")), false, "隔离视觉服务不得包含 .env");
  assert.equal(fs.existsSync(path.join(targetDir, ".env.local")), false, "隔离视觉服务不得包含 .env.local");
}

function spawnDetached(command, args, options) {
  const stdoutPath = path.join(options.logDir, `${options.name}.stdout.log`);
  const stderrPath = path.join(options.logDir, `${options.name}.stderr.log`);
  const stdout = fs.openSync(stdoutPath, "a");
  const stderr = fs.openSync(stderrPath, "a");
  const child = spawn(command, args, {
    cwd: options.cwd,
    env: options.env,
    detached: true,
    windowsHide: true,
    stdio: ["ignore", stdout, stderr],
  });
  fs.closeSync(stdout);
  fs.closeSync(stderr);
  child.unref();
  return child.pid;
}

async function waitForUrl(url, label, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (response.ok) return response;
    } catch {
      // The isolated service is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`${label}启动超时`);
}

async function waitForSignedSummary(baseUrl, secret, label, timeoutMs = 45_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${baseUrl}/api/boss-dashboard/summary`, {
        cache: "no-store",
        headers: summaryHeaders(secret),
      });
      if (response.ok) return response;
    } catch {
      // The isolated service is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`${label}启动超时`);
}

async function postJson(url, body, headers = {}) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    redirect: "manual",
  });
}

function summaryHeaders(secret) {
  const pathname = "/api/boss-dashboard/summary";
  const timestamp = String(Date.now());
  return {
    "X-XCL-Timestamp": timestamp,
    "X-XCL-Signature": crypto.createHmac("sha256", secret).update(`GET\n${pathname}\n${timestamp}`).digest("hex"),
  };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sanitizedLogTail(logDir, fileNames, secrets) {
  return fileNames.flatMap((fileName) => {
    const file = path.join(logDir, fileName);
    if (!fs.existsSync(file)) return [];
    let content = fs.readFileSync(file, "utf8").slice(-6_000);
    secrets.filter(Boolean).forEach((secret) => {
      content = content.replaceAll(secret, "[REDACTED]");
    });
    content = content
      .replace(/(authorization|cookie|api[-_ ]?key|token|secret)(\s*[:=]\s*)\S+/gi, "$1$2[REDACTED]")
      .replace(/https?:\/\/[^\s"']+\?(?:[^\s"']+)/g, "[REDACTED_URL]");
    return [`${fileName}:\n${content}`];
  }).join("\n");
}

async function start() {
  if (fs.existsSync(stateFile)) throw new Error("已有隔离产物联调实例，请先执行 cleanup");
  await Promise.all([textPort, visualPort, visualDataPort, workbenchPort].map(assertPortFree));

  const textSource = path.resolve(String(process.env.XCL_TEST_TEXT_SOURCE || ""));
  if (!textSource || textSource === path.parse(textSource).root || !fs.existsSync(path.join(textSource, "server.js"))) {
    throw new Error("必须通过 XCL_TEST_TEXT_SOURCE 指定文字工作台项目目录");
  }
  const visualSource = path.resolve(String(process.env.XCL_TEST_VISUAL_SOURCE || ""));
  if (!visualSource || visualSource === path.parse(visualSource).root || !fs.existsSync(path.join(visualSource, "app"))) {
    throw new Error("必须通过 XCL_TEST_VISUAL_SOURCE 指定视觉工作台项目目录");
  }

  fs.mkdirSync(workDir, { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "xiaochaling-artifact-e2e-"));
  const isolatedTextDir = path.join(tempDir, "text");
  const isolatedVisualDir = path.join(tempDir, "visual");
  const isolatedWorkbenchDir = path.join(tempDir, "workbench");
  const runtimeDir = path.join(tempDir, "runtime");
  fs.mkdirSync(isolatedTextDir, { recursive: true });
  fs.mkdirSync(isolatedVisualDir, { recursive: true });
  fs.mkdirSync(isolatedWorkbenchDir, { recursive: true });
  fs.mkdirSync(runtimeDir, { recursive: true });
  copyIsolatedText(textSource, isolatedTextDir);
  copyIsolatedVisual(visualSource, isolatedVisualDir);
  copyIsolatedWorkbench(isolatedWorkbenchDir);

  const adminPassword = crypto.randomBytes(32).toString("base64url");
  const sessionSecret = crypto.randomBytes(48).toString("base64url");
  const auditSecret = crypto.randomBytes(48).toString("base64url");
  const textSummarySecret = crypto.randomBytes(48).toString("base64url");
  const visualSummarySecret = crypto.randomBytes(48).toString("base64url");
  const visualServiceKey = crypto.randomBytes(48).toString("base64url");
  const visualAssetToken = crypto.randomBytes(48).toString("base64url");
  const visualOwnerId = crypto.randomUUID();
  const visualProjectId = crypto.randomUUID();
  const visualTaskId = crypto.randomUUID();
  const syntheticContact = `demo_${crypto.randomBytes(8).toString("hex")}`;
  const expectedMaskedContact = `${syntheticContact.slice(0, 2)}***${syntheticContact.slice(-2)}`;
  let textPid;
  let visualDataPid;
  let visualPid;
  let workbenchPid;

  try {
    textPid = spawnDetached(process.execPath, ["server.js"], {
      name: "text",
      cwd: isolatedTextDir,
      logDir: runtimeDir,
      env: {
        ...process.env,
        DISABLE_DOTENV_LOAD: "true",
        PORT: String(textPort),
        HOST: "127.0.0.1",
        PUBLIC_ORIGIN: textUrl,
        CUSTOMER_SERVICE_PUBLIC_ORIGIN: textUrl,
        ALLOW_INSECURE_PUBLIC_ORIGIN: "true",
        TRUST_PROXY_LOOPBACK: "true",
        SESSION_SECRET: sessionSecret,
        AUDIT_HMAC_SECRET: auditSecret,
        AUTH_ADMIN_USERNAME: "isolated_admin",
        AUTH_ADMIN_PASSWORD_HASH: hashPassword(adminPassword),
        AUTH_USER_USERNAME: "",
        AUTH_USER_PASSWORD_HASH: "",
        DEEPSEEK_API_KEY: "",
        MOCK_FALLBACK: "true",
        ALLOW_CUSTOM_AI_BASE_URL: "false",
        UPLOADS_FILE: path.join(runtimeDir, "uploads.json"),
        AUDIT_LOG_PATH: path.join(runtimeDir, "audit.log"),
        CUSTOMER_SERVICE_RECORDS_PATH: path.join(runtimeDir, "customer-records.json"),
        BOSS_OUTPUT_SUMMARIES_PATH: path.join(runtimeDir, "boss-output-summaries.json"),
        BOSS_SUMMARY_HMAC_SECRET: textSummarySecret,
        CUSTOMER_SERVICE_RETENTION_DAYS: "90",
        CUSTOMER_SERVICE_ENABLED: "true",
        RATE_LIMIT_GLOBAL_MAX: "1000",
      },
    });
    await waitForUrl(`${textUrl}/api/health`, "隔离文字服务");

    const loginResponse = await postJson(`${textUrl}/api/login`, {
      username: "isolated_admin",
      password: adminPassword,
    }, { Origin: textUrl, "X-Forwarded-For": "198.51.100.51" });
    assert.equal(loginResponse.status, 200);
    const login = await loginResponse.json();
    const cookie = String(loginResponse.headers.get("set-cookie") || "").split(";", 1)[0];
    assert.ok(cookie && login.csrfToken);

    const generationResponse = await postJson(`${textUrl}/api/generate`, {
      mode: "moments",
      input: "围绕安化茶园晨雾写一条适合老板确认的朋友圈文案",
    }, { Origin: textUrl, Cookie: cookie, "X-CSRF-Token": login.csrfToken });
    assert.equal(generationResponse.status, 200, "隔离文案必须真实经过生成接口");

    const chatResponse = await postJson(`${textUrl}/api/customer-service/chat`, {
      question: "我想采购一批茶叶作为企业礼物",
      history: [],
      website: "",
    }, { Origin: textUrl, "X-Forwarded-For": "198.51.100.52" });
    assert.equal(chatResponse.status, 200);
    const chat = await chatResponse.json();
    const leadResponse = await postJson(`${textUrl}/api/customer-service/lead`, {
      conversationId: chat.conversationId,
      name: "隔离演示客户",
      contact: syntheticContact,
      need: "企业礼赠，计划采购一批茶叶，数量与预算待人工确认",
      consent: true,
      website: "",
    }, { Origin: textUrl, "X-Forwarded-For": "198.51.100.52" });
    assert.equal(leadResponse.status, 201);

    const summaryResponse = await fetch(`${textUrl}/api/boss-dashboard/summary`, {
      headers: summaryHeaders(textSummarySecret),
      cache: "no-store",
    });
    assert.equal(summaryResponse.status, 200);
    const textSummary = await summaryResponse.json();
    assert.equal(textSummary.copywriter.capability, "朋友圈文案");
    assert.equal(textSummary.copywriter.waitingForBossConfirm, true);
    assert.ok(textSummary.copywriter.summary.length <= 120);
    assert.equal(textSummary.customerService.todayConsultations, 1);
    assert.equal(textSummary.customerService.todayHighIntent, 1);
    assert.equal(textSummary.customerService.highIntentLeads[0].contactMasked, expectedMaskedContact);
    assert.ok(!JSON.stringify(textSummary).includes(syntheticContact));

    visualDataPid = spawnDetached(process.execPath, [path.join(visualSource, "scripts", "isolated-supabase-fixture.mjs")], {
      name: "visual-data",
      cwd: visualSource,
      logDir: runtimeDir,
      env: {
        ...process.env,
        ISOLATED_SUPABASE_PORT: String(visualDataPort),
        ISOLATED_VISUAL_OWNER_ID: visualOwnerId,
        ISOLATED_VISUAL_PROJECT_ID: visualProjectId,
        ISOLATED_VISUAL_TASK_ID: visualTaskId,
        ISOLATED_VISUAL_ASSET_TOKEN: visualAssetToken,
        ISOLATED_VISUAL_CREATED_AT: new Date().toISOString(),
      },
    });
    await waitForUrl(`${visualDataUrl}/health`, "隔离视觉数据服务");

    const visualNextBin = path.join(visualSource, "node_modules", "next", "dist", "bin", "next");
    visualPid = spawnDetached(process.execPath, [visualNextBin, "dev", "--webpack", "-H", "127.0.0.1", "-p", String(visualPort)], {
      name: "visual",
      cwd: isolatedVisualDir,
      logDir: runtimeDir,
      env: {
        ...process.env,
        NEXT_PUBLIC_SUPABASE_URL: visualDataUrl,
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "isolated-publishable-key",
        SUPABASE_SERVICE_ROLE_KEY: visualServiceKey,
        BOSS_SUMMARY_HMAC_SECRET: visualSummarySecret,
        BOSS_SUMMARY_OWNER_USER_ID: visualOwnerId,
        BOSS_PREVIEW_ALLOWED_ORIGINS: visualDataUrl,
        ALLOW_INSECURE_BOSS_PREVIEW: "true",
        CANVAS_ADMIN_LOGIN_ENABLED: "true",
        CANVAS_ADMIN_REQUIRED_ROLE: "admin",
        APP_URL: visualUrl,
        KIE_API_KEY: "isolated-kie-placeholder",
        KIE_CALLBACK_SECRET: crypto.randomBytes(48).toString("base64url"),
      },
    });
    const visualSummaryResponse = await waitForSignedSummary(visualUrl, visualSummarySecret, "隔离视觉工作台");
    const visualReadinessResponse = await waitForUrl(`${visualUrl}/api/readiness`, "隔离视觉 readiness");
    const visualReadiness = await visualReadinessResponse.json();
    assert.equal(visualReadiness.ok, true);
    assert.equal(visualReadiness.bossSummary.ok, true);
    assert.equal(visualReadiness.authentication.bossSummaryOwnerAvailable, true);
    const visualSummary = await visualSummaryResponse.json();
    assert.equal(visualSummary.visual.id, visualTaskId);
    assert.equal(visualSummary.visual.taskName, "隔离联调：企业茶礼视觉海报");
    assert.equal(visualSummary.visual.workType, "AI 文生图");
    assert.equal(visualSummary.visual.waitingForBossChoice, true);
    assert.ok(visualSummary.visual.summary.length <= 120);
    const visualPayload = JSON.stringify(visualSummary);
    assert.ok(!visualPayload.includes("完整企业资料"));
    assert.ok(!visualPayload.includes("isolated-provider"));
    assert.ok(!visualPayload.includes(visualAssetToken));
    assert.ok(!visualPayload.includes(visualServiceKey));
    const previewResponse = await fetch(`${visualUrl}${visualSummary.visual.previewPath}`, { cache: "no-store" });
    assert.equal(previewResponse.status, 200);
    assert.equal(previewResponse.headers.get("content-type"), "image/png");
    assert.ok((await previewResponse.arrayBuffer()).byteLength > 0);

    const workbenchNextBin = path.join(sourceWorkbenchDir, "node_modules", "next", "dist", "bin", "next");
    workbenchPid = spawnDetached(process.execPath, [workbenchNextBin, "dev", "-H", "127.0.0.1", "-p", String(workbenchPort)], {
      name: "workbench",
      cwd: isolatedWorkbenchDir,
      logDir: runtimeDir,
      env: {
        ...process.env,
        XCL_TEXT_API_BASE_URL: textUrl,
        XCL_VISUAL_API_BASE_URL: visualUrl,
        XCL_CUSTOMER_API_BASE_URL: textUrl,
        XCL_TEXT_SUMMARY_HMAC_SECRET: textSummarySecret,
        XCL_VISUAL_SUMMARY_HMAC_SECRET: visualSummarySecret,
        XCL_REQUEST_TIMEOUT_MS: "2500",
        NEXT_PUBLIC_XCL_TEXT_WORKSPACE_URL: textUrl,
        NEXT_PUBLIC_XCL_VISUAL_WORKSPACE_URL: visualUrl,
        NEXT_PUBLIC_XCL_CUSTOMER_SERVICE_URL: `${textUrl}/tea-service`,
      },
    });
    const workbenchResponse = await waitForUrl(workbenchUrl, "隔离老板工作台", 45_000);
    const html = await workbenchResponse.text();
    assert.match(html, /真实业务数据/);
    assert.match(html, /朋友圈文案/);
    assert.match(html, /茶园晨雾/);
    assert.match(html, /AI 文生图/);
    assert.match(html, /企业茶礼视觉海报/);
    assert.ok(html.includes(expectedMaskedContact));
    assert.ok(!html.includes(syntheticContact));
    [adminPassword, cookie, textSummarySecret, visualSummarySecret, visualServiceKey, visualAssetToken, sessionSecret].forEach((secret) => {
      assert.doesNotMatch(html, new RegExp(escapeRegExp(secret)));
    });
    const bossReadinessResponse = await waitForUrl(`${workbenchUrl}/api/readiness`, "隔离老板工作台 readiness");
    const bossReadiness = await bossReadinessResponse.json();
    assert.equal(bossReadiness.ok, true);
    assert.equal(bossReadiness.basePath, "/boss");
    assert.equal(bossReadiness.listen, "localhost:3004");
    assert.ok(Object.values(bossReadiness.upstreams).every((state) => state === "ready"));
    [textSummarySecret, visualSummarySecret, visualServiceKey, visualAssetToken].forEach((secret) => {
      assert.doesNotMatch(JSON.stringify(bossReadiness), new RegExp(escapeRegExp(secret)));
    });

    const state = {
      version: 1,
      startedAt: new Date().toISOString(),
      tempDir,
      textPid,
      visualDataPid,
      visualPid,
      workbenchPid,
      ports: { text: textPort, visual: visualPort, visualData: visualDataPort, workbench: workbenchPort },
      urls: { text: textUrl, visual: visualUrl, workbench: workbenchUrl },
      expected: {
        copywriterType: "朋友圈文案",
        visualType: "AI 文生图",
        todayConsultations: 1,
        todayHighIntent: 1,
        contactMasked: expectedMaskedContact,
      },
    };
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), "utf8");
    console.log(JSON.stringify({ ok: true, ...state.urls, ports: state.ports, assertions: state.expected }));
  } catch (error) {
    const diagnostics = sanitizedLogTail(runtimeDir, ["visual.stdout.log", "visual.stderr.log", "visual-data.stderr.log"], [
      visualSummarySecret,
      visualServiceKey,
      visualAssetToken,
    ]);
    if (workbenchPid) killTree(workbenchPid);
    if (visualPid) killTree(visualPid);
    if (visualDataPid) killTree(visualDataPid);
    if (textPid) killTree(textPid);
    safeRemoveTempDir(tempDir);
    fs.rmSync(stateFile, { force: true });
    if (diagnostics) console.error(diagnostics);
    throw error;
  }
}

const command = process.argv[2] || "start";
if (command === "start") await start();
else if (command === "cleanup") console.log(JSON.stringify(cleanupFromState()));
else throw new Error("仅支持 start 或 cleanup");
