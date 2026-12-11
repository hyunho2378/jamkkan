#!/bin/zsh
# 사용: ios/run.sh <빌드폴더 이름> [화면 이름]  예) ios/run.sh build result-danger
# 프로젝트를 다시 만들고 시뮬레이터용으로 빌드한 뒤, 화면 이름이 있으면 그 화면으로 바로 띄워 screens/<화면>.png로 찍는다.
cd "$(dirname "$0")"
OUT=${1:-build}
ROUTE=${2:-}
DEV="${DEV:-iPhone 17}"
xcodegen generate -q || exit 1
xcodebuild -project Jamkkan.xcodeproj -scheme Jamkkan -destination "platform=iOS Simulator,name=$DEV" -derivedDataPath "$OUT" CODE_SIGNING_ALLOWED=NO build > "/tmp/xb_jam_$OUT.log" 2>&1
CODE=$?
grep -E "error:" "/tmp/xb_jam_$OUT.log" | sort -u | head -20
echo "BUILD_EXIT=$CODE"
[ $CODE -ne 0 ] && exit $CODE
xcrun simctl boot "$DEV" 2>/dev/null
xcrun simctl install "$DEV" "$OUT/Build/Products/Debug-iphonesimulator/Jamkkan.app"
if [ -n "$ROUTE" ]; then
  xcrun simctl terminate "$DEV" app.jamkkan.ios 2>/dev/null
  xcrun simctl launch "$DEV" app.jamkkan.ios -route "$ROUTE" ${ANCHOR:+-anchor $ANCHOR} >/dev/null
  sleep ${WAIT:-3}
  xcrun simctl io "$DEV" screenshot "screens/$ROUTE${ANCHOR:+-$ANCHOR}.png" >/dev/null 2>&1 && echo "SHOT=screens/$ROUTE${ANCHOR:+-$ANCHOR}.png"
fi
