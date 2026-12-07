#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

[ "$(id -u)" -eq 0 ] || { echo "必须以 root 身份准备每日内容运行配置。" >&2; exit 1; }
runtime_file="${1:-/var/lib/xiaochaling-boss/runtime.env}"
[ -f "$runtime_file" ] || { echo "老板工作台运行配置不存在。" >&2; exit 1; }

has_key() { grep -qE "^$1=" "$runtime_file"; }
append_if_missing() {
  local key="$1" value="$2"
  has_key "$key" || printf '%s=%q\n' "$key" "$value" >> "$runtime_file"
}

output_root=/var/lib/xiaochaling-boss/daily-content
install -d -m 0750 -o ubuntu -g ubuntu "$output_root"
append_if_missing XCL_DAILY_CONTENT_OUTPUT_ROOT "$output_root"
append_if_missing XCL_DAILY_CONTENT_CRON_SECRET "$(openssl rand -hex 32)"
append_if_missing XCL_DAILY_CONTENT_DELIVERY_URL "https://example.com/boss/content-center"
append_if_missing XCL_DAILY_CONTENT_MODEL "gpt-5.6-luna"
append_if_missing XCL_DAILY_CONTENT_MAX_RETRIES "3"
append_if_missing XCL_DAILY_CONTENT_WEBHOOK_KIND "generic"
chown ubuntu:ubuntu "$runtime_file"
chmod 0600 "$runtime_file"
echo "每日内容运行配置与受保护成品目录已就绪；密钥未输出。"
