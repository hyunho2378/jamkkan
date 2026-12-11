#!/bin/zsh
# 웹 v1/engine.js 와 Swift 엔진이 예시 문자 12개에서 같은 등급과 점수를 내는지 맞춰 본다.
cd "$(dirname "$0")/.."
T=$(mktemp -d)
cat Jamkkan/Engine/Engine.swift Jamkkan/Engine/Samples.swift > $T/main.swift
cat >> $T/main.swift <<'SW'
for s in Samples.all { let a = Engine.analyze(s.text)!; print(s.id, a.level.rawValue, a.score, a.reasons.count) }
print(Engine.defang(Samples.all[0].text))
SW
swiftc -O $T/main.swift -o $T/par && $T/par > $T/swift.txt
node tools/parity_js.cjs > $T/js.txt
diff $T/swift.txt $T/js.txt && echo "PARITY=SAME" && cat $T/swift.txt
