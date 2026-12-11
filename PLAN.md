# 잠깐 제품 계획 (작업자 공용, 2026. 12. 11. 마감 23:59)

## 한 줄
받은 문자가 수상할 때 누르기 전에 붙여 넣거나 화면 사진을 올리면, 위험 등급과 이유, 진짜인지 확인하는 공식 경로를 쉬운 말로 알려 주고, 가족과 생활지원사가 한 번에 답해 주는 서비스.

## 기준 프로젝트 (반드시 따라 함)
- 미리(재난취약자 이송): 웹 콘솔과 휴대폰 화면 구조, 디자인 시스템, 부품, 3D 지도. 원본 `~/Desktop/00. 26-2학기/01. 교과목/01. 서비스 디자인/프로토타입/miri/client` (읽기만). 라이브 https://miri-indol.vercel.app (콘솔), /m (휴대폰 틀, 기기 선택 갤럭시, 아이폰, 폴드, 듀오).
- 드르륵(DRRRK) Swift: `~/.aside/u/0/sessions/2026-09-17_i9xI75ZBpsqMD00r/artifacts/20_drrrk_app/ios` (읽기만). Tokens.swift(DS 토큰), Router.swift(Route enum, Tab), ScreenRegistry.swift, Story.swift, Features/<묶음>/<묶음>Screens.swift 구조. README는 배지와 표 중심.
- 사용자 규칙: `~/.aside/u/0/skills/user/fullstack-product-setup/SKILL.md` "화면 금지 규칙" 1~20 전부, writing-rules. 테두리 금지, 알약 금지, 점 장식 금지, 아이브로 금지, 탁한 색 금지, 설명 문단 금지(작동 화면은 제목, 조작, 결과, 장면만), 이모지와 줄표와 가운뎃점 금지, "것" 금지.

## 저장소
- `~/development/jamkkan` (GitHub hyunho2378/jamkkan 공개, 브랜치 dev만 씀. main 만들지 않음)
- `client/` React 18 + Vite + Tailwind + tokens.js + lucide-react + zustand (미리 client 복사본에서 출발, 쓰지 않는 미리 파일은 마지막에 지움)
- `ios/` SwiftUI 앱(어르신과 가족 화면), 드르륵 구조
- `v1/` 첫 판(지울 예정)
- 배포: GitHub Pages(Actions로 client 빌드), 주소 https://hyunho2378.github.io/jamkkan/ , 시연 /demo

## 사람과 역할
- 어르신(휴대폰): 문자를 붙여 넣거나 화면 사진을 올려 확인, 결과를 듣고 가족에게 보내기, 이미 눌렀을 때 할 일
- 가족(휴대폰): 부모님이 보낸 확인 요청에 한 번 눌러 답장(괜찮아요, 누르지 마세요, 전화할게요)
- 생활지원사(웹 콘솔): 담당 어르신들의 확인 요청을 보고, 위험한데 가족 답이 없는 요청에 전화, 동네에 도는 수법 확인, 담당 어르신 휴대폰으로 주의 안내 보내기

## 경로
- `/console` 오늘의 현황
- `/console/requests` 확인 요청함(목록과 상세)
- `/console/map` 동네 현황(3D, 동해시 실제 지형과 건물 위에 동별 위험 요청 막대)
- `/console/people` 담당 어르신
- `/console/patterns` 수법 사전(13가지 유형, 진짜 확인 경로, 출처)
- `/console/notice` 주의 안내 보내기(휴대폰 미리보기)
- `/console/data` 통계(경찰청 전화금융사기 피해자 연령별 현황 2016~2025 실데이터)
- `/m` 휴대폰 틀(기기 선택), 시작 화면에서 어르신과 가족 고르기
- `/m/e` 어르신 홈, `/m/e/check` 결과, `/m/e/done` 이미 눌렀어요, `/m/e/history` 지난 확인
- `/m/g` 가족 홈(요청 목록), `/m/g/r/:id` 요청 상세와 답장
- `/demo` 자동 시연(코치마크와 자막, 콘솔과 휴대폰을 오가며)

## 데이터 (client/src/lib/jam/)
- `engine.js`: 판독 엔진(v1/engine.js를 ES 모듈로 옮김). analyze(text) 결과: score, level(danger, doubt, care, ok), label, inst, summary, category, catScam, reasons[], verify, actions[], ranges[], text. defang(text). SAMPLES, DONE, CATS.
- `seed.js`: 동해시 10개 행정동(천곡동, 송정동, 북삼동, 부곡동, 동호동, 발한동, 묵호동, 북평동, 망상동, 삼화동). 담당 어르신 24명(가명), 가족 연결, 최근 7일 확인 요청 약 48건(원문, 시각, 판독, 가족 답장 상태, 담당자 조치), 주의 안내 기록.
- `stats.js`: 경찰청_전화금융사기 피해자 연령별 현황(2025-12-31 기준, 공공데이터포털 15091221) 원값.
- 상태 저장: zustand 메모리 저장 + BroadcastChannel('jamkkan') 로 탭 사이 동기화. localStorage와 sessionStorage 쓰지 않음.

## 판독 등급 문구 (화면, 앱, Swift 모두 같게)
- danger 위험해요 / 누르지 말고 지워요.
- doubt 의심스러워요 / 누르지 말고 가족에게 먼저 보여 줘요.
- care 조심하세요 / 링크 대신 직접 확인해요.
- ok 위험 신호가 없어요 / 그래도 링크보다 앱이나 공식 주소로 직접 확인하면 가장 안전해요.

## AI
- 화면 사진 읽기: tesseract.js(한국어 학습 모델) 브라우저 안 글자 인식. 메뉴와 단추에 "AI" 표시는 이 기능에만.
- 판독은 규칙 엔진. "AI 판독"이라고 쓰지 않음.

## 출처 (화면 밖 문서와 수법 사전에만)
- 출처: 경찰청, 전화금융사기 피해자 연령별 현황(2025. 12. 31.)
- 출처: 경찰청 교통민원24, 교통민원24 사칭 문자사기(스미싱) 주의(2026. 11. 2.)
- 출처: 한국인터넷진흥원 불법스팸대응센터, 스미싱 문자 신고 및 확인 방법(2025. 12. 9.)
- 출처: 국민건강보험공단, 공단 사칭 범죄 주의 안내
- 출처: 금융위원회, 스미싱 피해 예방수칙(2025. 1. 20.)
