#!/usr/bin/env bash
# DK News setup: email updates for digitsandkineto.com, on the Pi that runs the
# DASH Parkour party server (it reuses that Pi's Cloudflare login and Node).
#
# Run once on the Pi (safe to run again, e.g. to update the code or the key):
#   curl -fsSL https://raw.githubusercontent.com/ActuallyDigitsofpi314159/DigitsAndKineto/main/_news-server/setup.sh | DK_NEWS_ACCOUNT=yourname.ipzmarketing.com bash
#
# It asks for the Mailrelay API key (typed in, never shown or saved anywhere
# but /etc/dk-news, readable only by root). It then:
#   - installs the service in /opt/dk-news and the `dk-news` command,
#   - checks Mailrelay (sender, "Website Updates" and "Team" groups),
#   - creates the tunnel "dk-news" and points news.digitsandkineto.com at it,
#   - starts dk-news and its tunnel, and restarts them after crashes and reboots.
# The party server and its tunnel are not touched.
#
# Options (right before "bash"): DK_NEWS_HOSTNAME=news.example.com,
# DK_NEWS_OVERWRITE=1 (take over the address from an old, deleted tunnel).

set -euo pipefail

RAW="https://raw.githubusercontent.com/ActuallyDigitsofpi314159/DigitsAndKineto/main/_news-server"
HOSTNAME_WANTED="${DK_NEWS_HOSTNAME:-news.digitsandkineto.com}"
TUNNEL="dk-news"
PORT=8790

ok()   { printf '  \033[32m✓\033[0m %s\n' "$*"; }
info() { printf '  · %s\n' "$*"; }
warn() { printf '  \033[33m!\033[0m %s\n' "$*"; }
bad()  { printf '  \033[31m✗\033[0m %s\n' "$*" >&2; }

echo "DK News setup for $HOSTNAME_WANTED"

# The account address, with or without https:// and a path.
ACCOUNT="$(printf '%s' "${DK_NEWS_ACCOUNT:-}" | sed -E 's#^[a-zA-Z]+://##; s#/.*$##' | tr 'A-Z' 'a-z')"
if ! printf '%s' "$ACCOUNT" | grep -qE '^[a-z0-9-]+(\.[a-z0-9-]+)+$'; then
  bad "Put your Mailrelay account address right before \"bash\", e.g. ... | DK_NEWS_ACCOUNT=yourname.ipzmarketing.com bash"
  exit 1
fi
ok "Mailrelay account $ACCOUNT"

NODE="$(command -v node || true)"
if [ -z "$NODE" ] || ! "$NODE" -e 'process.exit(+process.versions.node.split(".")[0] >= 18 ? 0 : 1)'; then
  bad "Node.js 18 or newer is needed (the DASH Parkour setup installs it)."; exit 1
fi
command -v cloudflared >/dev/null 2>&1 || { bad "cloudflared is not installed (run the DASH Parkour setup first)."; exit 1; }
CERT="${TUNNEL_ORIGIN_CERT:-$HOME/.cloudflared/cert.pem}"
[ -r "$CERT" ] || { bad "No Cloudflare login at $CERT. Run this as the user that ran the DASH Parkour setup."; exit 1; }
sudo -v </dev/tty

# ---- secrets (kept when re-running) ----
SECRETS=/etc/dk-news/secret.env
old_value() { sudo sed -n "s/^$1=//p" "$SECRETS" 2>/dev/null || true; }
KEY="${DK_NEWS_API_KEY:-$(old_value MAILRELAY_API_KEY)}"
if [ -z "$KEY" ]; then
  printf '  Paste the Mailrelay API key and press Enter (it stays hidden): ' >/dev/tty
  read -rs KEY </dev/tty; echo >/dev/tty
fi
[ -n "$KEY" ] || { bad "No API key given."; exit 1; }
ADMIN="$(old_value DK_NEWS_ADMIN_TOKEN)"
[ -n "$ADMIN" ] || ADMIN="$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"

sudo install -d -m 755 /opt/dk-news /etc/dk-news
TMP="$(mktemp)"
curl -fsSL "$RAW/dk-news.js" -o "$TMP" && sudo install -m 644 "$TMP" /opt/dk-news/dk-news.js && rm -f "$TMP"
ok "Service code installed in /opt/dk-news"

printf '{\n  "account": "%s",\n  "publicUrl": "https://%s"\n}\n' "$ACCOUNT" "$HOSTNAME_WANTED" | sudo tee /etc/dk-news/config.json >/dev/null
printf 'MAILRELAY_API_KEY=%s\nDK_NEWS_ADMIN_TOKEN=%s\n' "$KEY" "$ADMIN" | sudo tee "$SECRETS" >/dev/null
sudo chmod 600 "$SECRETS"
unset KEY

sudo tee /usr/local/bin/dk-news >/dev/null <<EOF
#!/bin/sh
# dk-news status | check | preview [post] | cancel <post> | pause | resume | test
[ "\$(id -u)" = 0 ] || exec sudo "\$0" "\$@"
set -a; . $SECRETS; set +a
DK_NEWS_CONFIG=/etc/dk-news/config.json exec $NODE /opt/dk-news/dk-news.js "\$@"
EOF
sudo chmod 755 /usr/local/bin/dk-news
ok "Command installed: dk-news"

if RESULT="$(sudo /usr/local/bin/dk-news test 2>&1)"; then
  ok "$RESULT"
else
  warn "Mailrelay check failed: $RESULT"
  warn "Setup continues; fix that in Mailrelay, then run: sudo dk-news test"
fi

# ---- tunnel: news.<domain> -> this service ----
cf() { cloudflared tunnel --origincert "$CERT" "$@"; }
tunnel_id() {
  cf list --name "$TUNNEL" --output json 2>/dev/null |
    python3 -c 'import json,sys; d=json.load(sys.stdin) or []; print(d[0]["id"] if d else "")' 2>/dev/null || true
}
ID="$(tunnel_id)"
if [ -z "$ID" ]; then
  cf create "$TUNNEL" >/dev/null
  ID="$(tunnel_id)"
  [ -n "$ID" ] || { bad "Cloudflare did not report the new tunnel."; exit 1; }
fi
ok "Tunnel $TUNNEL ($ID)"
ROUTE_ARGS=()
[ "${DK_NEWS_OVERWRITE:-}" = 1 ] && ROUTE_ARGS=(--overwrite-dns)
if ROUTE="$(cf route dns ${ROUTE_ARGS[@]+"${ROUTE_ARGS[@]}"} "$TUNNEL" "$HOSTNAME_WANTED" 2>&1)" ||
   printf '%s' "$ROUTE" | grep -qi "already configured to route to your tunnel"; then
  ok "$HOSTNAME_WANTED → tunnel $TUNNEL"
else
  bad "Could not point $HOSTNAME_WANTED at the tunnel:"; printf '      %s\n' "$ROUTE" >&2
  printf '%s' "$ROUTE" | grep -qi "already exists" && bad "If it was an old, deleted tunnel of ours, run again with DK_NEWS_OVERWRITE=1 right before \"bash\"."
  exit 1
fi
TOKEN="$(cf token "$TUNNEL" 2>/dev/null | tr -d '[:space:]')"
[ -n "$TOKEN" ] || { bad "Could not read the tunnel token."; exit 1; }
printf 'TUNNEL_TOKEN=%s\n' "$TOKEN" | sudo tee /etc/dk-news/tunnel.env >/dev/null
sudo chmod 600 /etc/dk-news/tunnel.env

# ---- services ----
sudo tee /etc/systemd/system/dk-news.service >/dev/null <<EOF
[Unit]
Description=DK News (email updates for digitsandkineto.com)
After=network-online.target
Wants=network-online.target

[Service]
EnvironmentFile=$SECRETS
Environment=DK_NEWS_CONFIG=/etc/dk-news/config.json
ExecStart=$NODE /opt/dk-news/dk-news.js serve
Restart=always
RestartSec=5
DynamicUser=yes
StateDirectory=dk-news

[Install]
WantedBy=multi-user.target
EOF
sudo tee /etc/systemd/system/dk-news-tunnel.service >/dev/null <<EOF
[Unit]
Description=DK News tunnel ($HOSTNAME_WANTED)
After=network-online.target
Wants=network-online.target

[Service]
EnvironmentFile=/etc/dk-news/tunnel.env
ExecStart=$(command -v cloudflared) --no-autoupdate tunnel --url http://127.0.0.1:$PORT run
Restart=always
RestartSec=5
DynamicUser=yes

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable dk-news.service dk-news-tunnel.service >/dev/null 2>&1
sudo systemctl restart dk-news.service dk-news-tunnel.service
ok "Services started (they also start after a reboot)"

for _ in $(seq 1 20); do curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1 && break; sleep 1; done
if curl -fsS "http://127.0.0.1:$PORT/health" >/dev/null 2>&1; then ok "Service answers on the Pi"
else warn "The service isn't answering yet (see: journalctl -u dk-news -n 30)"; fi
for _ in $(seq 1 24); do curl -fsS "https://$HOSTNAME_WANTED/health" >/dev/null 2>&1 && break; sleep 5; done
if curl -fsS "https://$HOSTNAME_WANTED/health" >/dev/null 2>&1; then ok "https://$HOSTNAME_WANTED works"
else warn "https://$HOSTNAME_WANTED isn't reachable yet; new addresses can take a few minutes."; fi

cat <<EOF

Done. The subscribe box on the Updates page appears once https://$HOSTNAME_WANTED answers.
  sudo dk-news status     what it's doing
  sudo dk-news preview    email the newest post to the Team group now
  sudo dk-news cancel ID  stop a post that is waiting to be sent
  sudo dk-news test       check the Mailrelay connection
New posts are found within 10 minutes, previewed to Team, and sent 30 minutes later.
EOF
