import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const projectRoot = process.cwd();
const read = (path) => readFileSync(join(projectRoot, path), "utf8");

const homePage = read("src/app/page.tsx");
const dualEntryHome = read("src/components/home/DualEntryHome.tsx");
const dualEntryCss = read("src/components/home/DualEntryHome.module.css");
const routes = read("src/app/[tab]/page.tsx");
const appShell = read("src/components/AppShell.tsx");
const navigation = read("src/components/Navigation.tsx");
const config = read("src/components/home/worldConfig.ts");
const portals = read("src/components/portals/WorldPortals.tsx");
const store = read("src/store/useDemoStore.tsx");

test("the root page uses the two-entry home instead of the dual-leaf home", () => {
  assert.match(homePage, /DualEntryHome/);
  assert.doesNotMatch(homePage, /SeedlingWorld/);
  assert.match(dualEntryHome, /工作与生活双入口/);
  assert.match(dualEntryHome, /dual-entry-reference\.png/);
  assert.doesNotMatch(dualEntryHome, /WorkWorldPanel|LifeWorldPanel|WorldNavigation/);
});

test("the two home entries use verified existing destinations", () => {
  assert.match(dualEntryHome, /https:\/\/demoai\.com\/boss\?view=planning/);
  assert.match(dualEntryHome, /LIFE_CHECK_IN_ROUTE = "\/check-in"/);
  assert.doesNotMatch(dualEntryHome, /target="_blank"/);
  assert.match(dualEntryHome, /对接 BOSS · AI 自动生成/);
  assert.match(dualEntryHome, /茶苗打卡 · 成长陪伴/);

  assert.equal(config.includes("https://example.com/boss?view=planning"), true);
  assert.equal(portals.includes("https://example.com/boss?view=planning"), true);
});

test("responsive and reduced-motion styles remain available", () => {
  assert.match(dualEntryCss, /@media \(max-width: 720px\)/);
  assert.match(dualEntryCss, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(dualEntryCss, /100svh/);
  assert.match(dualEntryCss, /safe-area-inset-bottom/);
  assert.match(dualEntryCss, /--scene-ratio: 1\.779/);
});

test("direct refresh routes and home return links remain wired", () => {
  for (const route of ["life", "check-in", "tea-seedling", "tea-house", "profile", "work", "tea"]) {
    assert.equal(routes.includes(route), true, `${route} route is missing`);
  }
  assert.match(appShell, /href="\/" aria-label="返回工作与生活首页"/);
  assert.match(navigation, /href="\/"/);
  assert.match(navigation, /href: "\/"/);
});

test("existing unified state and feature routes remain intact", () => {
  assert.equal(store.includes("xiaochaling-unified-demo-v2"), true);
  assert.equal(store.includes("dailyStreakAwarded"), true);
  for (const route of ["/tea-seedling", "/tea-house", "/profile"]) {
    assert.equal(navigation.includes(route), true, `${route} navigation is missing`);
  }
});
