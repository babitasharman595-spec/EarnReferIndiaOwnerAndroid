#!/usr/bin/env bash
# EarnReferIndia auto-post: one-time setup for Termux (Android). Asks simple questions, then starts posting.
set -e
IN="${INPUT:-/dev/tty}"
exec 3< "$IN"
DIR="${EP_DIR:-$HOME/eri-autopost}"
BASE="${DL_BASE:-https://raw.githubusercontent.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/feat/telegram-autopost-2026-12-19/scripts/telegram-hub}"
mkdir -p "$DIR"; cd "$DIR"

echo "== 1/4 ज़रूरी सॉफ़्टवेयर =="
if [ -z "$SKIP_PKG" ] && command -v pkg >/dev/null 2>&1; then pkg install -y nodejs curl >/dev/null 2>&1 || pkg install -y nodejs curl; fi
command -v node >/dev/null || { echo "Node.js नहीं मिला। Termux में 'pkg install nodejs' चलाकर फिर से कोशिश करें।"; exit 1; }
curl -fsSL "$BASE/autopost.mjs" -o autopost.mjs

echo "== 2/4 जानकारी =="
printf "बॉट टोकन (टाइप करते समय दिखेगा नहीं): "; read -r -s TOKEN <&3; echo
printf "पहले चैनल का नाम (जैसे @MyChannel): "; read -r C1 <&3
printf "  हर कितने मिनट में पोस्ट? (जैसे 30): "; read -r M1 <&3
printf "  पोस्ट का टेक्स्ट: "; read -r T1 <&3
printf "दूसरे चैनल का नाम: "; read -r C2 <&3
printf "  हर कितने मिनट में पोस्ट? (जैसे 1): "; read -r M2 <&3
printf "  पोस्ट का टेक्स्ट: "; read -r T2 <&3

C1="$C1" M1="$M1" T1="$T1" C2="$C2" M2="$M2" T2="$T2" node -e '
const e=process.env;
const cfg={channels:[{chat:e.C1.trim(),everyMinutes:Number(e.M1),messages:[e.T1]},{chat:e.C2.trim(),everyMinutes:Number(e.M2),messages:[e.T2]}]};
require("fs").writeFileSync("autopost.config.json",JSON.stringify(cfg,null,2));'
umask 077
{ echo "EARNREFERINDIA_BOT_TOKEN=$TOKEN"; echo "AUTO_POST_ENABLED=true"; [ -n "$TELEGRAM_API_BASE" ] && echo "TELEGRAM_API_BASE=$TELEGRAM_API_BASE"; true; } > .env

cat > start.sh <<'EOS'
#!/usr/bin/env bash
cd "$(dirname "$0")"; rm -f STOP
command -v termux-wake-lock >/dev/null 2>&1 && termux-wake-lock
set -a; . ./.env; set +a
nohup bash -c 'while true; do node autopost.mjs run; [ -f STOP ] && break; sleep 5; done' > runner.out 2>&1 &
echo "चालू हो गया। बंद करने के लिए: bash stop.sh   |   स्थिति: bash status.sh"
EOS
echo 'cd "$(dirname "$0")"; touch STOP; echo "बंद करने का आदेश दे दिया गया (कुछ सेकंड में रुक जाएगा)।"' > stop.sh
echo 'cd "$(dirname "$0")"; tail -n 15 autopost-log.jsonl 2>/dev/null || echo "अभी कोई लॉग नहीं है।"' > status.sh

echo "== 3/4 जाँच: क्या बॉट दोनों चैनलों में एडमिन है? =="
( set -a; . ./.env; set +a; node autopost.mjs check )
printf "सब OK है तो पोस्टिंग चालू करें? (y/n): "; read -r GO <&3
if [ "$GO" = "y" ] || [ "$GO" = "Y" ]; then bash start.sh; echo "== 4/4 चालू =="; else echo "चालू नहीं किया। बाद में: bash $DIR/start.sh"; fi
