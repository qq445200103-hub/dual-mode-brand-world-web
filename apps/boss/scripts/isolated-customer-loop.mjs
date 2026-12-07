import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workbenchDir = path.resolve(scriptDir, "..");
const workDir = path.join(workbenchDir, "work");
const stateFile = path.join(workDir, "isolated-loop-state.json");
const backendPort = 33202;
const workbenchPort = 33107;
const backendUrl = `http://127.0.0.1:${backendPort}`;
const workbenchUrl = `http://127.0.0.1:${workbenchPort}`;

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
  if (!resolved.startsWith(tempRoot) || !path.basename(resolved).startsWith("xiaochaling-boss-e2e-")) {
    throw new Error("拒绝清理未经验证的临时目录");
  }
  fs.rmSync(resolved, { recursive: true, force: true });
}

function cleanupFromState() {
  if (!fs.existsSync(stateFile)) return { cleaned: false, reason: "no_state" };
  const state = JSON.parse(fs.readFileSync(stateFile, "utf8"));
  killTree(Number(state.workbenchPid));
  killTree(Number(state.backendPid));
  safeRemoveTempDir(state.tempDir);
  fs.rmSync(stateFile, { force: true });
  return {
    cleaned: true,
    backendPort: state.backendPort,
    workbenchPort: state.workbenchPort,
  };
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
  const digest = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  return `scrypt$${salt.toString("base64url")}$${digest.toString("base64url")}`;
}

function copyIsolatedBackend(sourceDir, targetDir) {
  const requiredFiles = [
    "server.js",
    path.join("lib", "security.js"),
    path.join("lib", "boss-summary.js"),
    "customer-service.html",
    "customer-service.css",
    "customer-service.js",
  ];
  requiredFiles.forEach((relativePath) => {
    const source = path.join(sourceDir, relativePath);
    if (!fs.existsSync(source)) throw new Error(`缺少隔离客服运行文件：${relativePath}`);
    const target = path.join(targetDir, relativePath);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
  });
  const assetsSource = path.join(sourceDir, "assets");
  if (fs.existsSync(assetsSource)) fs.cpSync(assetsSource, path.join(targetDir, "assets"), { recursive: true });
  assert.equal(fs.existsSync(path.join(targetDir, ".env")), false, "隔离目录不得包含 .env");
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
  return { pid: child.pid, stdoutPath, stderrPath };
}

async function waitForUrl(url, label, timeoutMs = 20_000) {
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

async function postJson(url, body, headers = {}) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    redirect: "manual",
  });
}

async function start() {
  if (fs.existsSync(stateFile)) throw new Error("已有隔离联调实例，请先执行 cleanup");
  await assertPortFree(backendPort);
  await assertPortFree(workbenchPort);

  const backendSource = path.resolve(String(process.env.XCL_TEST_BACKEND_SOURCE || ""));
  if (!backendSource || backendSource === path.parse(backendSource).root) {
    throw new Error("必须通过 XCL_TEST_BACKEND_SOURCE 指定现有客服项目目录");
  }
  if (!fs.existsSync(path.join(backendSource, "server.js"))) throw new Error("客服项目目录无效");

  fs.mkdirSync(workDir, { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "xiaochaling-boss-e2e-"));
  const isolatedBackendDir = path.join(tempDir, "backend");
  const runtimeDir = path.join(tempDir, "runtime");
  fs.mkdirSync(isolatedBackendDir, { recursive: true });
  fs.mkdirSync(runtimeDir, { recursive: true });
  copyIsolatedBackend(backendSource, isolatedBackendDir);

  const uploadsFile = path.join(runtimeDir, "uploads.json");
  const recordsFile = path.join(runtimeDir, "customer-records.json");
  const auditLog = path.join(runtimeDir, "audit.log");
  fs.writeFileSync(uploadsFile, "[]", "utf8");

  const adminPassword = crypto.randomBytes(32).toString("base64url");
  const sessionSecret = crypto.randomBytes(48).toString("base64url");
  const auditSecret = crypto.randomBytes(48).toString("base64url");
  const bossSummarySecret = crypto.randomBytes(48).toString("base64url");
  const adminPasswordHash = hashPassword(adminPassword);
  let backendProcess;
  let workbenchProcess;

  try {
    backendProcess = spawnDetached(process.execPath, ["server.js"], {
      name: "backend",
      cwd: isolatedBackendDir,
      logDir: runtimeDir,
      env: {
        ...process.env,
        DISABLE_DOTENV_LOAD: "true",
        PORT: String(backendPort),
        HOST: "127.0.0.1",
        PUBLIC_ORIGIN: backendUrl,
        CUSTOMER_SERVICE_PUBLIC_ORIGIN: backendUrl,
        ALLOW_INSECURE_PUBLIC_ORIGIN: "true",
        TRUST_PROXY_LOOPBACK: "true",
        SESSION_SECRET: sessionSecret,
        AUDIT_HMAC_SECRET: auditSecret,
        AUTH_ADMIN_USERNAME: "isolated_admin",
        AUTH_ADMIN_PASSWORD_HASH: adminPasswordHash,
        AUTH_USER_USERNAME: "",
        AUTH_USER_PASSWORD_HASH: "",
        DEEPSEEK_API_KEY: "",
        MOCK_FALLBACK: "true",
        ALLOW_CUSTOM_AI_BASE_URL: "false",
        UPLOADS_FILE: uploadsFile,
        AUDIT_LOG_PATH: auditLog,
        CUSTOMER_SERVICE_RECORDS_PATH: recordsFile,
        BOSS_OUTPUT_SUMMARIES_PATH: path.join(runtimeDir, "boss-output-summaries.json"),
        BOSS_SUMMARY_HMAC_SECRET: bossSummarySecret,
        CUSTOMER_SERVICE_RETENTION_DAYS: "90",
        CUSTOMER_SERVICE_ENABLED: "true",
        RATE_LIMIT_GLOBAL_MAX: "1000",
        RATE_LIMIT_CUSTOMER_CHAT_MAX: "12",
        RATE_LIMIT_CUSTOMER_CHAT_DAILY_MAX: "60",
        RATE_LIMIT_CUSTOMER_LEAD_MAX: "5",
      },
    });
    await waitForUrl(`${backendUrl}/api/health`, "隔离客服后端");

    const question = "我想采购一批茶叶作为企业礼物";
    const chatResponse = await postJson(`${backendUrl}/api/customer-service/chat`, {
      question,
      history: [],
      website: "",
    }, { Origin: backendUrl, "X-Forwarded-For": "198.51.100.42" });
    assert.equal(chatResponse.status, 200, "客服咨询必须成功");
    const chat = await chatResponse.json();
    assert.equal(typeof chat.answer, "string");
    assert.ok(chat.answer.length > 10, "客服回答不能为空");
    assert.doesNotMatch(chat.answer, /(?:¥|￥|\d+(?:\.\d+)?\s*元)/, "不得虚构具体价格");
    assert.doesNotMatch(chat.answer, /库存充足|现货充足|保证有货/, "不得虚构库存");
    assert.doesNotMatch(chat.answer, /治疗|治愈|降血压|降血糖|抗癌/, "不得虚构医疗功效");

    const syntheticContact = `demo_${crypto.randomBytes(8).toString("hex")}`;
    const expectedMaskedContact = `${syntheticContact.slice(0, 2)}***${syntheticContact.slice(-2)}`;
    const syntheticNeed = "企业礼赠，计划采购一批茶叶，具体数量和预算待人工确认";
    const leadResponse = await postJson(`${backendUrl}/api/customer-service/lead`, {
      conversationId: chat.conversationId,
      name: "隔离演示客户",
      contact: syntheticContact,
      need: syntheticNeed,
      consent: true,
      website: "",
    }, { Origin: backendUrl, "X-Forwarded-For": "198.51.100.42" });
    assert.equal(leadResponse.status, 201, "客户同意后的留资必须成功");

    const loginResponse = await postJson(`${backendUrl}/api/login`, {
      username: "isolated_admin",
      password: adminPassword,
    }, { Origin: backendUrl, "X-Forwarded-For": "198.51.100.43" });
    assert.equal(loginResponse.status, 200, "隔离管理员登录必须成功");
    const cookie = String(loginResponse.headers.get("set-cookie") || "").split(";", 1)[0];
    assert.ok(cookie, "隔离会话 Cookie 必须存在");

    const inquiriesResponse = await fetch(`${backendUrl}/api/customer-service/inquiries`, {
      headers: { Cookie: cookie, "X-Forwarded-For": "198.51.100.43" },
      cache: "no-store",
    });
    assert.equal(inquiriesResponse.status, 200, "受保护的客服摘要接口必须成功");
    const inquiries = await inquiriesResponse.json();
    assert.equal(inquiries.todayConsultations, 1);
    assert.equal(inquiries.todayHighIntent, 1);
    assert.equal(inquiries.pendingLeads, 1);
    assert.equal(inquiries.highIntentLeads[0].contactMasked, expectedMaskedContact);
    assert.notEqual(inquiries.highIntentLeads[0].contactMasked, syntheticContact);

    const nextBin = path.join(workbenchDir, "node_modules", "next", "dist", "bin", "next");
    workbenchProcess = spawnDetached(process.execPath, [nextBin, "dev", "-p", String(workbenchPort)], {
      name: "workbench",
      cwd: workbenchDir,
      logDir: runtimeDir,
      env: {
        ...process.env,
        XCL_TEXT_API_BASE_URL: backendUrl,
        XCL_VISUAL_API_BASE_URL: "",
        XCL_CUSTOMER_API_BASE_URL: backendUrl,
        XCL_TEXT_SUMMARY_HMAC_SECRET: bossSummarySecret,
        XCL_VISUAL_SUMMARY_HMAC_SECRET: "",
        XCL_REQUEST_TIMEOUT_MS: "2000",
        NEXT_PUBLIC_XCL_TEXT_WORKSPACE_URL: backendUrl,
        NEXT_PUBLIC_XCL_VISUAL_WORKSPACE_URL: "http://localhost:33301",
        NEXT_PUBLIC_XCL_CUSTOMER_SERVICE_URL: `${backendUrl}/tea-service`,
      },
    });
    const workbenchResponse = await waitForUrl(workbenchUrl, "隔离老板工作台", 30_000);
    const html = await workbenchResponse.text();
    assert.match(html, /真实状态 \+ 演示降级/);
    assert.match(html, /今日客户咨询/);
    assert.match(html, /高意向线索/);
    assert.ok(html.includes(expectedMaskedContact));
    assert.match(html, /企业礼赠/);
    assert.ok(!html.includes(syntheticContact));
    assert.doesNotMatch(html, new RegExp(adminPassword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.doesNotMatch(html, new RegExp(cookie.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));

    const state = {
      version: 1,
      startedAt: new Date().toISOString(),
      backendPort,
      workbenchPort,
      backendPid: backendProcess.pid,
      workbenchPid: workbenchProcess.pid,
      tempDir,
      expected: {
        todayConsultations: 1,
        todayHighIntent: 1,
        pendingLeads: 1,
        contactMasked: expectedMaskedContact,
      },
    };
    fs.writeFileSync(stateFile, JSON.stringify(state, null, 2), "utf8");
    console.log(JSON.stringify({
      ok: true,
      backendUrl,
      workbenchUrl,
      ports: { backend: backendPort, workbench: workbenchPort },
      assertions: state.expected,
    }));
  } catch (error) {
    if (workbenchProcess?.pid) killTree(workbenchProcess.pid);
    if (backendProcess?.pid) killTree(backendProcess.pid);
    safeRemoveTempDir(tempDir);
    fs.rmSync(stateFile, { force: true });
    throw error;
  }
}

const command = process.argv[2] || "start";
if (command === "cleanup") {
  console.log(JSON.stringify(cleanupFromState()));
} else if (command === "start") {
  await start();
} else {
  throw new Error("仅支持 start 或 cleanup");
}
