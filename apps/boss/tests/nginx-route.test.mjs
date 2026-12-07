import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const nginxConfig = readFileSync(
  new URL("../scripts/server/xiaochaling-boss.nginx.conf", import.meta.url),
  "utf8",
);

test("/boss canonical route proxies directly without a slash redirect loop", () => {
  const exactLocation = nginxConfig.match(/location = \/boss \{([\s\S]*?)\n\}/)?.[1] || "";

  assert.match(exactLocation, /proxy_pass http:\/\/127\.0\.0\.1:3004;/);
  assert.doesNotMatch(exactLocation, /return 30[78] \/boss\/?;/);
});
