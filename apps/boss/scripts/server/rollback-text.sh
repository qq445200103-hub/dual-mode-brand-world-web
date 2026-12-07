#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

[ "$(id -u)" -eq 0 ] || { echo "必须以 root 身份回滚。" >&2; exit 1; }
[ "$#" -eq 1 ] || { echo "用法：rollback-text.sh <安全备份目录>" >&2; exit 1; }
backup_dir="$(realpath -e "$1")"
case "$backup_dir" in /var/backups/codex-security/boss-v1-*) ;; *) echo "拒绝使用未批准的备份目录。" >&2; exit 1;; esac
(cd "$backup_dir" && sha256sum -c --quiet SHA256SUMS)
[ -f "$backup_dir/text.tgz" ] || { echo "备份中没有文字服务。" >&2; exit 1; }

stamp="$(date -u +%Y%m%dT%H%M%SZ)"
failed="/opt/tea-ai-assistant.failed-$stamp"
node_bin=/opt/node-v24.18.0-linux-x64/bin/node
[ -x "$node_bin" ] || { echo "缺少文字服务固定的 Node.js 24.18.0。" >&2; exit 1; }
sudo -u ubuntu env PM2_HOME=/home/ubuntu/.pm2 pm2 delete tea-ai-assistant >/dev/null 2>&1 || true
[ ! -e "$failed" ] || { echo "失败版本目录已存在。" >&2; exit 1; }
[ ! -e /opt/tea-ai-assistant ] || mv /opt/tea-ai-assistant "$failed"
tar --acls --xattrs --numeric-owner -xzf "$backup_dir/text.tgz" -C /
chown -R ubuntu:ubuntu /opt/tea-ai-assistant
sudo -u ubuntu env PM2_HOME=/home/ubuntu/.pm2 pm2 start /opt/tea-ai-assistant/server.js --name tea-ai-assistant --cwd /opt/tea-ai-assistant --interpreter "$node_bin"
sudo -u ubuntu env PM2_HOME=/home/ubuntu/.pm2 pm2 save
curl --fail --silent http://localhost:3002/api/health | grep -qx '{"ok":true}'
printf '文字服务已逐服务回滚；失败版本保留于 %s\n' "$failed"
