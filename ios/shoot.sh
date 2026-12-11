#!/bin/zsh
# 사용: ios/shoot.sh  빌드 한 번 하고 주요 화면을 모두 시뮬레이터에서 찍어 screens/ 에 둔다.
cd "$(dirname "$0")"
LOG=/tmp/jam_shoot.log
: > $LOG
DEV="${DEV:-iPhone 17}"
xcrun simctl list devices available >> $LOG 2>&1
xcodegen generate -q >> $LOG 2>&1 || { echo "SHOOT_DONE GEN_FAIL" >> $LOG; exit 1; }
xcodebuild -project Jamkkan.xcodeproj -scheme Jamkkan -destination "platform=iOS Simulator,name=$DEV" -derivedDataPath build_sim CODE_SIGNING_ALLOWED=NO build > /tmp/xb_jam_sim.log 2>&1
CODE=$?
echo "BUILD_EXIT=$CODE" >> $LOG
grep -E "error:" /tmp/xb_jam_sim.log | sort -u | head -20 >> $LOG
grep -cE "warning:" /tmp/xb_jam_sim.log | sed 's/^/WARNINGS=/' >> $LOG
[ $CODE -ne 0 ] && { echo "SHOOT_DONE BUILD_FAIL" >> $LOG; exit 1; }
xcrun simctl boot "$DEV" >> $LOG 2>&1
xcrun simctl bootstatus "$DEV" -b >> $LOG 2>&1
xcrun simctl status_bar "$DEV" override --time "9:41" --batteryState charged --batteryLevel 100 >> $LOG 2>&1
xcrun simctl install "$DEV" build_sim/Build/Products/Debug-iphonesimulator/Jamkkan.app >> $LOG 2>&1
shot() {
  local route=$1 anchor=$2 name=$1
  [ -n "$anchor" ] && name="$1-$2"
  xcrun simctl terminate "$DEV" app.jamkkan.ios >/dev/null 2>&1
  if [ -n "$anchor" ]; then
    xcrun simctl launch "$DEV" app.jamkkan.ios -route "$route" -anchor "$anchor" >/dev/null 2>&1
  else
    xcrun simctl launch "$DEV" app.jamkkan.ios -route "$route" >/dev/null 2>&1
  fi
  sleep ${WAIT:-4}
  xcrun simctl io "$DEV" screenshot "screens/$name.png" >/dev/null 2>&1 && echo "SHOT=screens/$name.png" >> $LOG
}
for r in ${ROUTES:-home home-filled result-danger result-ok done done-detail history family-list family-detail}; do shot $r; done
for a in ${ANCHORS:-reasons actions}; do shot result-danger $a; done
echo "SHOOT_DONE OK" >> $LOG
