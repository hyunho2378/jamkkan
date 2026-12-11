// 생활지원사 메뉴. 일 순서대로 놓는다: 오늘 현황 확인, 확인 요청 처리, 동네 현황, 담당 어르신, 수법 사전, 주의 안내.
import { BarChart3, BookOpenText, Inbox, LayoutDashboard, LayoutGrid, MapPinned, Megaphone, Archive, Smartphone, UsersRound, PlayCircle } from 'lucide-react'

export const MAIN_NAV = [
  { key: 'home', to: '/console', end: true, label: '오늘 확인 현황', Icon: LayoutDashboard, match: ['/console'], exact: true },
  { key: 'requests', to: '/console/requests', label: '확인 요청함', Icon: Inbox, match: ['/console/requests'], queue: true },
  { key: 'map', to: '/console/map', label: '동별 지도', Icon: MapPinned, match: ['/console/map'] },
  { key: 'people', to: '/console/people', label: '담당 어르신', Icon: UsersRound, match: ['/console/people'] },
  { key: 'notice', to: '/console/notice', label: '주의 문자 발송', Icon: Megaphone, match: ['/console/notice'] }
]

export const SUB_NAV = [
  { key: 'patterns', to: '/console/patterns', label: '사기 문자 종류', Icon: BookOpenText, match: ['/console/patterns'] },
  { key: 'data', to: '/console/data', label: '연령별 피해 통계', Icon: BarChart3, match: ['/console/data'] }
]

export const PUBLIC_NAV = [
  { key: 'mobile', href: `${import.meta.env.BASE_URL}m`, label: '휴대폰 화면', Icon: Smartphone },
  { key: 'demo', href: `${import.meta.env.BASE_URL}demo`, label: '시연 영상', Icon: PlayCircle }
]

export const DOCS_NAV = []

export const RAIL_GROUPS = [
  { key: 'work', label: '업무', Icon: LayoutGrid, items: MAIN_NAV },
  { key: 'admin', label: '자료', Icon: Archive, items: SUB_NAV },
  { key: 'public', label: '외부', Icon: Smartphone, items: PUBLIC_NAV }
]

export function groupOf(pathname) {
  if (SUB_NAV.some((m) => m.match?.some((p) => pathname === p || pathname.startsWith(p + '/')))) return 'admin'
  return 'work'
}

export const SECTION_TABS = {}

export function sectionOf(pathname) {
  return [...MAIN_NAV, ...SUB_NAV].find((m) => (m.exact ? pathname === m.to : m.match.some((p) => pathname === p || pathname.startsWith(p + '/'))))
}
