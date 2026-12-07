#!/usr/bin/env bash
set -Eeuo pipefail
umask 022

[ "$(id -u)" -eq 0 ] || { echo "必须以 root 身份安装每日定时任务。" >&2; exit 1; }
cat > /usr/local/sbin/xcl-daily-content-run <<'RUNNER'
#!/usr/bin/env bash
set -Eeuo pipefail
set -a
source /var/lib/xiaochaling-boss/runtime.env
set +a
cd /opt/xiaochaling-boss
exec npm run content:daily
RUNNER
chmod 0755 /usr/local/sbin/xcl-daily-content-run
cat > /etc/cron.d/xiaochaling-daily-content <<'CRON'
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
CRON_TZ=Asia/Shanghai
0 7 * * * ubuntu /usr/local/sbin/xcl-daily-content-run >> /var/log/xiaochaling-daily-content-cron.log 2>&1
CRON
chmod 0644 /etc/cron.d/xiaochaling-daily-content
touch /var/log/xiaochaling-daily-content-cron.log
chown ubuntu:ubuntu /var/log/xiaochaling-daily-content-cron.log
chmod 0640 /var/log/xiaochaling-daily-content-cron.log
echo "青禾茶业示例每日内容任务已安装：北京时间每天 07:00。"
