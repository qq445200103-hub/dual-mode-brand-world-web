#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

[ "$(id -u)" -eq 0 ] || { echo "必须以 root 身份回滚。" >&2; exit 1; }
[ "$#" -eq 1 ] || { echo "用法：rollback-visual.sh <安全备份目录>" >&2; exit 1; }
backup_dir="$(realpath -e "$1")"
case "$backup_dir" in /var/backups/codex-security/boss-v1-*) ;; *) echo "拒绝使用未批准的备份目录。" >&2; exit 1;; esac
(cd "$backup_dir" && sha256sum -c --quiet SHA256SUMS)
[ -f "$backup_dir/visual.tgz" ] || { echo "备份中没有视觉服务。" >&2; exit 1; }

stamp="$(date -u +%Y%m%dT%H%M%SZ)"
failed="/opt/yishui-canvas.failed-$stamp"
sudo -u ubuntu env PM2_HOME=/home/ubuntu/.pm2 pm2 delete yishui-canvas >/dev/null 2>&1 || true
[ ! -e "$failed" ] || { echo "失败版本目录已存在。" >&2; exit 1; }
[ ! -e /opt/yishui-canvas ] || mv /opt/yishui-canvas "$failed"
tar --acls --xattrs --numeric-owner -xzf "$backup_dir/visual.tgz" -C /
chown -R ubuntu:ubuntu /opt/yishui-canvas
sudo -u ubuntu env PM2_HOME=/home/ubuntu/.pm2 pm2 start npm --name yishui-canvas --cwd /opt/yishui-canvas -- start
sudo -u ubuntu env PM2_HOME=/home/ubuntu/.pm2 pm2 save
curl --fail --silent http://localhost:3001/api/readiness >/dev/null
printf '视觉服务已逐服务回滚；失败版本保留于 %s\n' "$failed"
