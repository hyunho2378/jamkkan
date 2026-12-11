// 휴대폰 셸 두 묶음(미리 shells.jsx 구조 그대로).
// 어르신(/m/e): 탭 3개(확인, 지난 확인, 눌렀어요). 가족(/m/g): 탭 없는 목록과 상세.
// 컴퓨터 창에서 열면 휴대폰 틀(DeviceFrame) 하나를 가운데에 두고, 틀 안에서는 화면을 그대로 보인다.
import { lazy, Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { History, MessageSquareText, ShieldAlert, UserRound, UsersRound } from 'lucide-react'
import { shouldUseFrame } from './devices.js'
import { useReportPathToFrame } from './DeviceFrame.jsx'
import { PlatformProvider } from './usePlatform.js'
import { MobileRoot, AppBar, BottomNav, List, ListRow } from './ui.jsx'
import useJamStore, { personOf } from '../store/useJamStore.js'
import usePageTitle from '../hooks/usePageTitle.js'
import './jam.css'

const DeviceFrameHost = lazy(() => import('./DeviceFrame.jsx'))

function frameDecision() {
  if (typeof window === 'undefined') return false
  let coarse = false
  try { coarse = window.matchMedia('(pointer: coarse)').matches } catch { coarse = false }
  return shouldUseFrame({ inFrame: window.self !== window.top, coarse, width: window.innerWidth, search: window.location.search })
}

export function MobileProviderLayout() {
  const [framed] = useState(frameDecision)
  if (framed) return <Suspense fallback={null}><DeviceFrameHost /></Suspense>
  return (
    <PlatformProvider>
      <PathReporter />
      <Outlet />
    </PlatformProvider>
  )
}
function PathReporter() {
  const loc = useLocation()
  useReportPathToFrame(loc)
  return null
}

// /m 시작 화면. 누구 휴대폰인지 고른다
export function MobileStart() {
  const navigate = useNavigate()
  const me = personOf(useJamStore((s) => s.me))
  usePageTitle('휴대폰 화면')
  return (
    <MobileRoot>
      <div className="mob-screen">
        <AppBar title="PAUSE" large />
        <main id="main" className="mob-content no-nav jam-big">
          <List label="화면 고르기">
            <ListRow lead={<UserRound size={24} />} title="어르신 휴대폰" subtitle={`${me.dong} ${me.name}님`} chevron onClick={() => navigate('/m/e')} />
            <ListRow lead={<UsersRound size={24} />} title="가족 휴대폰" subtitle={`${me.family.rel} ${me.family.name}님`} chevron onClick={() => navigate('/m/g')} />
          </List>
        </main>
      </div>
    </MobileRoot>
  )
}

const ELDER_TABS = [
  { key: 'check', label: '확인', path: '/m/e', icon: MessageSquareText },
  { key: 'history', label: '지난 확인', path: '/m/e/history', icon: History },
  { key: 'done', label: '눌렀어요', path: '/m/e/done', icon: ShieldAlert }
]

export function ElderShell() {
  usePageTitle('PAUSE')
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const me = useJamStore((s) => s.me)
  const waitingReplies = useJamStore((s) => s.requests.filter((r) => r.personId === me && r.family.status === 'replied' && !r.seenReply && !r.family.seen).length)
  const current = ELDER_TABS.slice(1).find((t) => pathname.startsWith(t.path)) || ELDER_TABS[0]
  useEffect(() => { document.documentElement.lang = 'ko' }, [])
  return (
    <MobileRoot className="text-large">
      <div className="mob-screen">
        <Outlet />
        {!pathname.includes('/check/') && <BottomNav label="어르신 화면" items={ELDER_TABS.map((t) => {
          const Icon = t.icon
          return { key: t.key, label: t.label, icon: <Icon size={26} aria-hidden="true" />, onClick: () => navigate(t.path), current: current.key === t.key, badge: t.key === 'history' ? waitingReplies : 0 }
        })} />}
      </div>
    </MobileRoot>
  )
}

export function FamilyShell() {
  usePageTitle('PAUSE 가족')
  return (
    <MobileRoot>
      <div className="mob-screen">
        <Outlet />
      </div>
    </MobileRoot>
  )
}
