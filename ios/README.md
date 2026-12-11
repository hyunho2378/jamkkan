# 잠깐 iOS

받은 문자를 붙여 넣거나 화면 사진을 고르면 판독 결과를 세 단계로 보여 주는 SwiftUI 앱이다. 맨 위 판정 카드에는 위험 등급과 지금 할 일 번호 목록을 크게 두고, 그 아래 수상한 부분 카드에는 표시한 받은 문자와 이유를 둔다. 마지막에 118 상담 전화와 이미 눌렀어요 목록, 가족에게 보내기 단추가 온다. 웹 `client/`와 같은 판독 엔진, 같은 등급 문구를 쓴다.

## 구조

- `Jamkkan/App`: 앱 시작(`JamkkanApp`), 탭 네 개(`RootView`), 화면 흐름(`Router`), 화면 연결(`ScreenRegistry`), 시연 데이터(`Story`)
- `Jamkkan/DesignSystem`: 색과 반경, 간격, 글자 단계, 그림자, 움직임 토큰(`Tokens.swift`)과 공통 부품(`Components.swift`)
- `Jamkkan/Engine`: 판독 엔진(`Engine.swift`, 웹 `v1/engine.js` 이식)과 예시 문자, 이미 눌렀을 때 할 일(`Samples.swift`)
- `Jamkkan/Features/Elder`: 어르신 화면(문자 확인, 판독 결과, 이미 눌렀어요, 지난 확인)과 사진 글자 읽기(Vision, 한국어), 소리로 듣기
- `Jamkkan/Features/Family`: 가족 화면(확인 요청 목록, 한 번 눌러 답장)
- `tools`: 엔진 일치 검사(`parity.sh`), 화면 그림 뽑기(`render_harness.swift`)

## 실행

```sh
ios/run.sh build            # 프로젝트 생성과 시뮬레이터 빌드, 설치
ios/run.sh build result-danger   # 그 화면으로 바로 띄워 screens/에 찍기
ios/shoot.sh                # 주요 화면을 모두 찍어 screens/에 두기
ios/tools/parity.sh         # 웹 엔진과 Swift 엔진 결과 비교
```

xcodegen(`brew install xcodegen`)과 Xcode 26, iPhone 17 시뮬레이터가 필요하다. 다른 기기는 `DEV="iPhone 16" ios/run.sh build`.

## 화면

| 이름(-route) | 화면 |
|---|---|
| home | 문자 확인 홈: 붙여넣기, AI로 사진 읽기, 확인하기, 예시 문자 |
| home-filled | 가족 사칭 예시가 들어간 홈 |
| result-danger | 택배 사칭 문자 판독 결과(위험해요) |
| result-ok | 쿠팡 도착 안내 판독 결과(위험 신호가 없어요) |
| done | 이미 눌렀어요: 상황 네 가지 |
| done-detail | 정보를 넣었거나 앱을 깔았을 때 할 일과 118 전화 |
| history | 지난 확인 |
| family-list | 가족 요청 목록 |
| family-detail | 확인 요청 상세와 답장(누르지 마세요, 전화할게요, 괜찮아요) |

결과 화면 아래쪽은 `-anchor reasons`, `-anchor actions`로 내려서 연다.

## AI 표시

화면 사진 글자 읽기만 AI(기기 안 Vision 글자 인식)다. 판독은 규칙 엔진이므로 화면에 AI 판독이라고 쓰지 않는다. 사진과 문자는 기기 밖으로 보내지 않고 저장하지 않는다.
