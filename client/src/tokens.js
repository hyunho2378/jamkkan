import { ios, m3, kitShadow } from './kitTokens.js'
// tokens.js G-Chat 디자인 토큰 단일 출처
// tailwind.config.js가 이 파일을 import한다. 컴포넌트는 Tailwind 클래스로만 쓴다.
// 이 파일 밖에서 hex와 px를 직접 쓰지 않는다. DESIGN.md와 값이 다르면 여기가 맞다.

// 2026-10-21 키트 색 역할 적용. 색 원본은 kitTokens.js.
// 기존 소비자 이름은 호환 별칭. 실제 값은 kitTokens.js에서만 정의한다.
export const krds = {
 gray: {0:ios.white,5:ios.grouped,10:ios.fill,20:ios.gray4,30:ios.gray3,40:ios.gray2,50:ios.secondaryText,60:ios.secondaryText,70:ios.secondaryText,80:ios.label,90:ios.label,95:ios.label},
 primary: {5:ios.grouped,10:ios.fill,20:ios.blue,30:ios.blue,40:ios.blue,50:m3.primary,60:m3.primary,70:m3.primary,80:m3.primary},
 point: {5:ios.grouped,10:ios.fill,20:ios.red,30:ios.red,40:ios.red,50:m3.error,60:m3.error,70:m3.error}
}
const g = krds.gray
const p = krds.primary
const r = krds.point

// 잠깐 색. 파랑 하나와 무채색(토스 회색 단계). 빨강은 위험 판정 글자와 사이렌, 문자 속 주소에만. 생 블랙과 생 화이트 없음
const ink = { 90: '#191F28', 70: '#4E5968', 60: '#6B7684', 50: '#8B95A1', 30: '#B0B8C1', 20: '#E5E8EB', 10: '#F2F4F6', 5: '#F2F4F6', 0: '#FDFDFE' }
// 2025 대한민국디자인전람회 앱 수상작 대조 뒤: 주 색은 먹색, 브랜드와 위험은 주황 하나(잠깐이 색)
const brand = { blue: '#191F28', blueHover: '#333D4B', red: '#E5560A' }
export const colors = {
  page: ink[0],
  canvas: ink[0],
  mute: ink[10],
  subtle: ink[0],
  text: { pri: ink[90], sec: ink[70], meta: ink[60], ter: ink[60], inverse: ink[0] },
  primary: { DEFAULT: brand.blue, hover: brand.blueHover, soft: ink[10], line: ink[20], text: brand.blue },
  signal: { DEFAULT: ink[10] },
  line: { sub: ink[10], def: ink[20], strong: ink[30] },
  danger: { DEFAULT: brand.red, strong: brand.red, soft: ink[5], text: brand.red },
  warning: { DEFAULT: ink[90], soft: ink[10], text: ink[90] },
  success: { DEFAULT: brand.blue, soft: ink[10], text: ink[90] },
  level: { danger: brand.red, doubt: ink[90], care: ink[60], ok: ink[30] },
  kind: { doc: brand.blue, sheet: brand.blue, form: brand.blue },
  chart: { 1: brand.blue, 2: ink[90], 3: ink[60], 4: ink[30], heat: { 1: ink[20], 2: ink[30], 3: ink[60], 4: ink[90] }, heatDanger: { 1: '#FFE3D1', 2: '#FFB98F', 3: '#FF6A13', 4: brand.red } }
}

// prefers-contrast: more 에서 교체하는 값. index.css @media 에서 CSS 변수로 덮는다
export const contrastOverrides = {
  'line-sub': colors.line.def,
  'text-meta': colors.text.sec
}

// 타이포. index.css @layer components 의 .type-* 클래스가 이 값을 그대로 쓴다
// 8단계. "죄다 얇아서 위계가 안 보인다"는 피드백으로 웨이트 사다리를 400 / 600 / 700 / 800 넷으로 벌렸다.
// 인접해 놓이는 짝은 최소 200 차이가 난다. 라벨(caption 600) 대 값(kpi 800), 카드 타이틀(h3 700) 대 본문(body 400),
// 델타(caption 600) 대 보조 문구(meta 400) 다. 큰 활자는 크기 하한을 올리고 자간을 좁혀 덩어리감을 줬다.
// 서체는 KRDS 표준 Pretendard GOV. 굵기는 KRDS 대로 400 과 700 두 가지만 쓴다
// 미리 UI_PLAYBOOK 2.2: 800 display kpi / 700 h1 h2 h3 / 600 caption strong 버튼 탭 표 헤더 / 400 본문. 500 금지
export const typography = {
  display: { size: 'clamp(30px, 2vw + 21px, 42px)', weight: 800, tracking: '-0.035em', leading: 1.14 },
  h1:      { size: 'clamp(24px, 1vw + 19px, 32px)', weight: 700, tracking: '-0.025em', leading: 1.2 },
  h2:      { size: 'clamp(18px, 0.5vw + 16px, 22px)', weight: 700, tracking: '-0.02em', leading: 1.25 },
  h3:      { size: 'clamp(17px, 0.3vw + 15.5px, 19px)', weight: 700, tracking: '-0.02em', leading: 1.3 },
  kpi:     { size: 'clamp(28px, 1.2vw + 22px, 40px)', weight: 800, tracking: '-0.03em', leading: 1.05 },
  body:    { size: 'clamp(15px, 0.2vw + 14px, 17px)', weight: 400, tracking: '-0.01em', leading: 1.7 },
  bodySm:  { size: 'clamp(13px, 0.15vw + 12.5px, 14px)', weight: 400, tracking: '-0.005em', leading: 1.55 },
  strong:  { size: 'clamp(13px, 0.15vw + 12.5px, 14px)', weight: 600, tracking: '-0.005em', leading: 1.55 },
  bodyStrong: { size: 'clamp(15px, 0.2vw + 14px, 17px)', weight: 600, tracking: '-0.01em', leading: 1.7 },
  caption: { size: 'clamp(11px, 0.1vw + 10.5px, 12px)', weight: 600, tracking: '0', leading: 1.4 },
  meta:    { size: '12px', weight: 400, tracking: '0.01em', leading: 1.4 },
  // 알림 카운트 전용. 벨 아이콘을 가리지 않으려면 배지가 16px 이어야 하고 그 안에 들어가는 유일한 크기다
  count:   { size: '10px', weight: 700, tracking: '0.01em', leading: 1 }
}

export const spacing = {
  0.5: '2px', 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '20px', 6: '24px',
  8: '32px', 10: '40px', 12: '48px', 14: '56px', 16: '64px', 20: '80px', 24: '96px',
  // 레이아웃 고정 치수
  nav: '64px',
  'nav-m': '56px',
  topbar: '56px',
  sidebar: '240px',
  rail: '64px',
  'chat-rail': '56px',
  'source-col': '340px',
  'source-col-md': '320px'
}

// DESIGN_DELTA.md 변경 3. 봄내와 동일한 6단 스케일. xs 는 작은 배지와 표 내부용
export const radius = {
  xs: '8px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '28px',
  full: '9999px'
}

// DESIGN_DELTA.md 변경 1·3 무보더 원칙. 깊이는 이 3단으로만.
// 관리자 카드 기본 sm, hover md, 드로어 모달 시트 lg.
// card 는 sm 별칭, float 는 lg 별칭으로 tailwind.config 에서 매핑한다(컴포넌트가 두 이름을 쓴다)
export const shadow = { none: 'none', ...kitShadow }

export const screens = {
  xs: '320px',
  sm: '390px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1440px',
  '3xl': '1920px',
  '4xl': '2560px',
  '5xl': '3840px'
}

export const layout = {
  pageMax: '1400px',
  wideMax: '1600px',
  chatMax: '1140px',
  composerMax: '680px',
  textMax: '720px',
  // 페이지 좌우 패딩. Tailwind 클래스 px-4 md:px-6 lg:px-8 xl:px-10 3xl:px-16
  pagePx: { xs: 16, md: 24, lg: 32, xl: 40, '3xl': 64 }
}

// DESIGN_DELTA.md 변경 4. UI 전환 상한 300ms 미만. 기존 page 320 은 dur 280 으로 내렸다
export const motion = {
  duration: {
    press: '120ms',   // press 피드백
    fast: '160ms',    // 색 배경 hover, 탭 인디케이터
    pop: '180ms',     // 드롭다운 팝 진입 퇴장
    dur: '280ms',     // 진입 페이지 전환
    sheet: '360ms'    // 드로어 시트
  },
  easing: {
    out: 'cubic-bezier(0.23,1,0.32,1)',      // 진입 퇴장 기본
    inOut: 'cubic-bezier(0.77,0,0.175,1)',   // 화면 내 이동
    drawer: 'cubic-bezier(0.32,0.72,0,1)',   // 시트 드로어
    spring: 'cubic-bezier(0.32,1.32,0.5,1)'  // 모멘텀 결과 전용. 일반 UI 금지
  },
  press: 'scale(0.97)',
  skeleton: { duration: '1.4s', from: colors.line.def, to: colors.text.ter }
}

export const zIndex = {
  base: '0',
  raised: '10',
  nav: '40',
  dropdown: '50',
  drawer: '60',
  modal: '70',
  toast: '80'
}

export const icon = {
  sizes: [16, 20, 24, 32, 48],
  stroke: 1.75
}
