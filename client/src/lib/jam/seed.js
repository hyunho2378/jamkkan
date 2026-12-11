// 시연용 자료. 동해시 행정동 10곳은 실제 이름, 사람과 문자는 지어낸 값이다.
// 시각은 지금 기준으로 거꾸로 셈해 언제 열어도 오늘 자료가 있다.
import { analyze } from './engine.js'

export const DONGS = ['천곡동', '송정동', '북삼동', '부곡동', '동호동', '발한동', '묵호동', '북평동', '망상동', '삼화동']

// 휴대폰 화면의 주인공. 묵호동에 혼자 사는 어르신과 강릉에 사는 딸
export const ME = 'p01'

export const PEOPLE = [
  { id: 'p01', name: '박순자', age: 79, dong: '묵호동', phone: '010-2381-4410', family: { name: '김민지', rel: '딸', phone: '010-5521-0932' }, alone: true },
  { id: 'p02', name: '김영철', age: 82, dong: '천곡동', phone: '010-4410-2287', family: { name: '김태호', rel: '아들', phone: '010-3392-1180' }, alone: true },
  { id: 'p03', name: '이옥희', age: 76, dong: '발한동', phone: '010-9921-3302', family: { name: '정수아', rel: '손녀', phone: '010-7712-4409' }, alone: false },
  { id: 'p04', name: '최말순', age: 84, dong: '북평동', phone: '010-3318-7720', family: null, alone: true },
  { id: 'p05', name: '정기남', age: 78, dong: '부곡동', phone: '010-6620-1194', family: { name: '정은비', rel: '딸', phone: '010-2219-8873' }, alone: true },
  { id: 'p06', name: '윤복례', age: 81, dong: '송정동', phone: '010-8812-0045', family: { name: '윤성민', rel: '아들', phone: '010-4471-6620' }, alone: true },
  { id: 'p07', name: '한상규', age: 75, dong: '북삼동', phone: '010-2290-5517', family: { name: '한지우', rel: '딸', phone: '010-9083-2271' }, alone: false },
  { id: 'p08', name: '장금자', age: 80, dong: '묵호동', phone: '010-7741-2208', family: null, alone: true },
  { id: 'p09', name: '오춘식', age: 83, dong: '망상동', phone: '010-5530-9912', family: { name: '오유진', rel: '손녀', phone: '010-6612-0038' }, alone: true },
  { id: 'p10', name: '서정임', age: 77, dong: '동호동', phone: '010-3304-6618', family: { name: '서민호', rel: '아들', phone: '010-1182-5530' }, alone: false },
  { id: 'p11', name: '권영자', age: 86, dong: '삼화동', phone: '010-4419-0072', family: { name: '권하나', rel: '딸', phone: '010-8820-3314' }, alone: true },
  { id: 'p12', name: '배동수', age: 79, dong: '천곡동', phone: '010-9912-4478', family: null, alone: true },
  { id: 'p13', name: '신순덕', age: 82, dong: '발한동', phone: '010-2277-1903', family: { name: '신동욱', rel: '아들', phone: '010-5590-2217' }, alone: true },
  { id: 'p14', name: '조병철', age: 74, dong: '북평동', phone: '010-6631-8820', family: { name: '조아라', rel: '딸', phone: '010-3328-7714' }, alone: false },
  { id: 'p15', name: '임화순', age: 88, dong: '묵호동', phone: '010-8814-3360', family: { name: '임재원', rel: '아들', phone: '010-2214-9902' }, alone: true },
  { id: 'p16', name: '황봉자', age: 80, dong: '부곡동', phone: '010-5528-0417', family: null, alone: true },
  { id: 'p17', name: '송기철', age: 77, dong: '송정동', phone: '010-7703-6612', family: { name: '송미래', rel: '딸', phone: '010-4482-1153' }, alone: false },
  { id: 'p18', name: '문옥자', age: 85, dong: '망상동', phone: '010-3381-2204', family: { name: '문지훈', rel: '아들', phone: '010-9917-6640' }, alone: true },
  { id: 'p19', name: '강정숙', age: 79, dong: '동호동', phone: '010-2240-7781', family: { name: '강서연', rel: '딸', phone: '010-6604-3381' }, alone: true },
  { id: 'p20', name: '노태식', age: 81, dong: '북삼동', phone: '010-8892-1137', family: null, alone: true },
  { id: 'p21', name: '유분이', age: 87, dong: '삼화동', phone: '010-4471-9920', family: { name: '유경민', rel: '아들', phone: '010-3310-4471' }, alone: true },
  { id: 'p22', name: '홍길자', age: 78, dong: '천곡동', phone: '010-6619-2283', family: { name: '홍수빈', rel: '손녀', phone: '010-7720-1194' }, alone: false },
  { id: 'p23', name: '백남순', age: 83, dong: '발한동', phone: '010-5507-3318', family: { name: '백지원', rel: '딸', phone: '010-2289-5502' }, alone: true },
  { id: 'p24', name: '안순례', age: 80, dong: '북평동', phone: '010-9930-4412', family: null, alone: true }
]

export const STAFF = { name: '이수진', role: '생활지원사', org: '동해시 노인맞춤돌봄' }

// 받은 문자 묶음. 사칭 문자는 실제로 돌았던 형태를 본떠 새로 쓴 문장이다
const POOL = [
  '[Web발신] [CJ대한통운] 택배 주소지 불일치로 반송 예정입니다. 주소 확인: http://cj-kr.top/a1B2',
  '[Web발신] [경찰청] 교통법규 위반 과태료 통지서가 발송되었습니다. 오늘까지 확인 바랍니다. https://bit.ly/3xYzAb',
  '[건강보험공단] 건강보험료 환급금 124,500원이 발생했습니다. 신청: nhis-refund.xyz/apply',
  '[국세청] 2026 연말정산 환급금 조회 안내. 확인: hometax-kr.com 에서 인증번호를 입력해 주세요.',
  '엄마 나 폰 액정 깨져서 친구폰으로 문자해. 급하게 문화상품권 사서 번호 좀 보내줘.',
  '[부고] 김OO님 모친상 빈소 안내입니다. 장소와 시간 확인: http://m-bugo.cc/2kQ',
  '[서울중앙지검] 귀하의 명의가 도용된 사건에 연루되어 계좌 동결 예정입니다. 담당 검사 02-1234-5678로 연락 바랍니다.',
  '[VIP 무료 종목 추천] 이번 주 상한가 예상 종목 공개합니다. 카카오톡 오픈채팅 입장: https://open.kakao.com/o/gAbC12',
  '[한국도로공사] 통행료 미납 3,400원이 발생했습니다. 12/13까지 납부 시 가산금이 없습니다. https://ex-kr.vip/pay',
  '[Web발신] 해외에서 회원님 계정에 로그인 시도가 있었습니다. 본인이 아니면 즉시 확인: https://naver-secure.shop/login',
  '[Web발신] [쿠팡] 주문하신 상품이 오늘 도착 예정입니다. 상세 내역: https://www.coupang.com/np/orders',
  '[국민건강보험공단] 2026년 건강검진 대상자입니다. 검진 기관은 대표전화 1577-1000에서 확인하실 수 있습니다.',
  '[우체국] 고객님 소포가 주소 불명으로 보관 중입니다. 24시간 내 확인하지 않으면 반송됩니다. epost-kr.icu/t',
  '아빠 나 핸드폰 고장나서 새 번호야. 급하게 결제할 게 있는데 대신 입금 좀 해줘.',
  '[모바일 청첩장] 저희 결혼합니다. 초대장 보기: http://wedding-card.site/inv',
  '[정부지원] 민생 지원금 대상자로 선정되었습니다. 신청 마감 오늘. 신청: gov-support.live/apply',
  '[KB국민카드] 해외 결제 승인 1,280,000원. 본인이 아닐 경우 고객센터 02-6411-2290 연락 바랍니다.',
  '[저금리 정부지원 대출] 최대 3천만원 당일 승인. 상담: 010-8812-4417',
  '[이벤트 당첨] 축하합니다. 경품 수령을 위해 앱 설치 후 본인 인증해 주세요. app-gift.click/d',
  '[금융감독원] 고객님 계좌가 범죄에 이용되어 보호 조치가 필요합니다. 원격 지원 앱 설치 후 연락 바랍니다.',
  '[동해시청] 12월 경로당 독감 예방접종 일정 안내드립니다. 문의는 보건소로 해 주세요.',
  '[농협] 고객님 계좌 출금 30,000원. 잔액 1,204,000원.',
  '[Web발신] [한진택배] 고객님의 상품이 배송 출발했습니다. 송장번호 5123-8872-1104',
  '[이파인] 주정차 위반 과태료 미납 안내. 납부 기한 지나면 가산금이 붙습니다. efine-go.xyz/pay',
  '이모 나 민수 친구폰이야. 폰 분실해서 급하게 부탁할게 있어.',
  '[국민연금] 연금 수령 계좌 확인이 필요합니다. 본인 확인: nps-check.top',
  '[카카오] 비정상 로그인이 감지되어 계정이 정지됩니다. 비밀번호 변경: kakao-safe.cc/pw',
  '[보건소] 내일 오전 10시 묵호동 경로당에서 혈압 측정이 있습니다.'
]

// 정해진 순서로 섞기(언제 열어도 같은 자료)
function rng(seed) {
  let s = seed >>> 0
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
}

const REPLIES = ['괜찮아요', '누르지 마세요', '전화할게요']

export function buildSeed(now = Date.now()) {
  const r = rng(20261211)
  const H = 3600 * 1000
  const requests = []
  // 7일 동안 52건. 오늘 몫을 많이 둔다
  for (let i = 0; i < 52; i++) {
    const p = PEOPLE[Math.floor(r() * PEOPLE.length)]
    const text = POOL[Math.floor(r() * POOL.length)]
    const hoursAgo = i < 20 ? r() * 9 + 0.2 : 9 + r() * 150
    const at = now - hoursAgo * H
    const result = analyze(text)
    const risky = result.level === 'danger' || result.level === 'doubt'
    let family = { status: 'none' }
    if (p.family) {
      const replied = r() < (hoursAgo < 9 ? 0.45 : 0.85)
      family = replied
        ? { status: 'replied', reply: risky ? REPLIES[r() < 0.75 ? 1 : 2] : REPLIES[0], at: at + (0.1 + r()) * H, seen: true }
        : { status: 'waiting' }
    }
    const needsStaff = risky && family.status !== 'replied'
    const staff = needsStaff
      ? (hoursAgo > 8 ? { status: 'done', action: r() < 0.5 ? '전화로 확인' : '방문해서 확인', at: at + 2 * H } : { status: 'todo' })
      : { status: 'none' }
    const clicked = risky && r() < 0.09 ? (r() < 0.6 ? 'opened' : 'entered') : null
    requests.push({ id: `r${String(i + 1).padStart(3, '0')}`, personId: p.id, at, text, source: r() < 0.3 ? '화면 사진' : '붙여넣기', result, family, staff, clicked })
  }
  requests.sort((a, b) => b.at - a.at)
  const notices = [
    { id: 'n1', at: now - 30 * H, title: '택배 반송 문자 주의', body: '택배 주소가 틀렸다는 문자 속 주소는 누르지 마세요. 택배는 쇼핑몰 앱에서 확인해요.', to: 'all', count: 24 },
    { id: 'n2', at: now - 96 * H, title: '과태료 문자 주의', body: '경찰서 과태료 고지서는 종이 우편이나 모바일 전자고지서로 와요. 문자 속 주소는 누르지 마세요.', to: 'all', count: 24 }
  ]
  return { requests, notices }
}
