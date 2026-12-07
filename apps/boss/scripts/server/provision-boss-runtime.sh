#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

if [ "$(id -u)" -ne 0 ]; then
  echo "必须以 root 身份准备运行配置。" >&2
  exit 1
fi
if [ "$#" -ne 2 ]; then
  echo "用法：provision-boss-runtime.sh <正式 Supabase 用户 UUID> <精确 HTTPS 图片 Origin>" >&2
  exit 1
fi

owner_id="$1"
preview_origin="$2"
uuid_pattern='^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$'
if ! [[ "$owner_id" =~ $uuid_pattern ]]; then
  echo "正式 Owner UUID 格式无效。" >&2
  exit 1
fi
if ! node -e 'const u=new URL(process.argv[1]);if(u.protocol!=="https:"||u.username||u.password||process.argv[1].replace(/\/$/,"")!==u.origin)process.exit(1)' "$preview_origin"; then
  echo "图片来源必须是无路径、无凭据的精确 HTTPS Origin。" >&2
  exit 1
fi

text_dir=/opt/tea-ai-assistant
visual_dir=/opt/yishui-canvas
runtime_dir=/var/lib/xiaochaling-boss
runtime_file="$runtime_dir/runtime.env"
for file in "$text_dir/.env" "$visual_dir/.env"; do
  if [ ! -f "$file" ]; then
    echo "缺少运行配置或安全更新脚本，停止准备。" >&2
    exit 1
  fi
done
if [ -e "$runtime_file" ]; then
  echo "老板工作台运行配置已存在；为避免静默轮换密钥，本脚本拒绝覆盖。" >&2
  exit 1
fi

rollback_dir="$(mktemp -d /tmp/xcl-boss-env-rollback.XXXXXX)"
chmod 0700 "$rollback_dir"
cp -a "$text_dir/.env" "$rollback_dir/text.env"
cp -a "$visual_dir/.env" "$rollback_dir/visual.env"
committed=false
cleanup_or_restore() {
  status=$?
  if [ "$committed" != true ]; then
    cp -a "$rollback_dir/text.env" "$text_dir/.env"
    cp -a "$rollback_dir/visual.env" "$visual_dir/.env"
    rm -f "$runtime_file" "$runtime_dir"/.runtime.env.* 2>/dev/null || true
  fi
  rm -rf "$rollback_dir"
  exit "$status"
}
trap cleanup_or_restore EXIT

text_secret="$(openssl rand -hex 32)"
visual_secret="$(openssl rand -hex 32)"
if [ "${#text_secret}" -ne 64 ] || [ "${#visual_secret}" -ne 64 ]; then
  echo "服务器随机密钥生成失败。" >&2
  exit 1
fi

text_json="$(node -e 'process.stdout.write(JSON.stringify({BOSS_SUMMARY_HMAC_SECRET:process.argv[1],BOSS_OUTPUT_SUMMARIES_PATH:"/var/lib/tea-ai-assistant/boss-output-summaries.json"}))' "$text_secret")"
visual_json="$(node -e 'process.stdout.write(JSON.stringify({BOSS_SUMMARY_HMAC_SECRET:process.argv[1],BOSS_SUMMARY_OWNER_USER_ID:process.argv[2],BOSS_PREVIEW_ALLOWED_ORIGINS:process.argv[3],ALLOW_INSECURE_BOSS_PREVIEW:"false"}))' "$visual_secret" "$owner_id" "$preview_origin")"

update_env_atomically() {
  local env_file="$1"
  local json_value="$2"
  local config_file
  config_file="$(mktemp /tmp/xcl-boss-config.XXXXXX)"
  printf '%s' "$json_value" > "$config_file"
  chmod 0600 "$config_file"
  if ! node - "$env_file" "$config_file" <<'NODE'
const fs = require('fs');
const [envFile, configFile] = process.argv.slice(2);
const updates = JSON.parse(fs.readFileSync(configFile, 'utf8'));
const lines = fs.readFileSync(envFile, 'utf8').split(/\r?\n/);
const keys = new Set(Object.keys(updates));
const kept = lines.filter((line) => {
  const match = line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=/);
  return !match || !keys.has(match[1]);
});
while (kept.at(-1) === '') kept.pop();
const quote = (value) => {
  const text = String(value);
  if (!text || /[\r\n\0']/.test(text)) throw new Error('invalid env value');
  return /^[A-Za-z0-9_./:@-]+$/.test(text) ? text : `'${text}'`;
};
const next = [...kept, '', '# Boss dashboard server-only configuration', ...Object.entries(updates).map(([key, value]) => `${key}=${quote(value)}`), ''].join('\n');
const temp = `${envFile}.${process.pid}.tmp`;
const stat = fs.statSync(envFile);
fs.writeFileSync(temp, next, { mode: 0o600 });
fs.chownSync(temp, stat.uid, stat.gid);
fs.renameSync(temp, envFile);
fs.chmodSync(envFile, 0o600);
NODE
  then
    rm -f "$config_file"
    echo "原子更新运行配置失败。" >&2
    return 1
  fi
  rm -f "$config_file"
}

update_env_atomically "$text_dir/.env" "$text_json"
update_env_atomically "$visual_dir/.env" "$visual_json"

install -d -m 0700 -o ubuntu -g ubuntu "$runtime_dir"
temp_file="$runtime_dir/.runtime.env.$$"
{
  printf 'XCL_TEXT_API_BASE_URL=http://localhost:3002\n'
  printf 'XCL_VISUAL_API_BASE_URL=http://localhost:3001\n'
  printf 'XCL_CUSTOMER_API_BASE_URL=http://localhost:3002\n'
  printf 'XCL_REQUEST_TIMEOUT_MS=2500\n'
  printf 'XCL_TEXT_SUMMARY_HMAC_SECRET=%s\n' "$text_secret"
  printf 'XCL_VISUAL_SUMMARY_HMAC_SECRET=%s\n' "$visual_secret"
  printf 'NEXT_PUBLIC_XCL_TEXT_WORKSPACE_URL=https://text.example.com\n'
  printf 'NEXT_PUBLIC_XCL_VISUAL_WORKSPACE_URL=https://canvas.example.com\n'
  printf 'NEXT_PUBLIC_XCL_CUSTOMER_SERVICE_URL=https://example.com/tea-service\n'
} > "$temp_file"
chown ubuntu:ubuntu "$temp_file"
chmod 0600 "$temp_file"
mv "$temp_file" "$runtime_file"

committed=true
unset text_secret visual_secret text_json visual_json owner_id preview_origin
trap - EXIT
rm -rf "$rollback_dir"
printf '老板工作台运行配置已在服务器生成；密钥值未输出。\n'
