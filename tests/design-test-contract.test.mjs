import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const projectRoot = process.cwd();
const read = (path) => readFileSync(join(projectRoot, path), "utf8");
const page = read("src/app/design-test/page.tsx");
const home = read("src/components/home/DesignTestHome.tsx");
const styles = read("src/components/home/DesignTestHome.module.css");

test("the design test is isolated and excluded from indexing", () => {
  assert.match(page, /DesignTestHome/);
  assert.match(page, /index: false/);
  assert.match(page, /follow: false/);
});

test("the design test keeps exactly the existing work and life destinations", () => {
  assert.match(home, /BOSS_WORK_URL/);
  assert.match(home, /LIFE_CHECK_IN_ROUTE/);
  assert.match(home, /dual-entry-reference\.png/);
  assert.match(home, /AI主动工作 · 结果直接交付/);
  assert.match(home, /茶苗成长 · 生活陪伴/);
  assert.equal((home.match(/styles\.desktopHotspot/g) ?? []).length, 2);
  assert.equal((home.match(/styles\.mobileCard\}/g) ?? []).length, 2);
  assert.doesNotMatch(home, /导航|案例|价格|FAQ|新闻|联系我们/);
});

test("the design test includes complete responsive and interaction states", () => {
  assert.match(styles, /cubic-bezier\(0\.32, 0\.72, 0, 1\)/);
  assert.match(styles, /:hover/);
  assert.match(styles, /:active/);
  assert.match(styles, /:focus-visible/);
  assert.match(styles, /\.cursorGlow/);
  assert.match(styles, /@media \(max-width: 720px\)/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(styles, /safe-area-inset-bottom/);
});
