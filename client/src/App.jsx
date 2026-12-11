// 경로는 PLAN.md 그대로. 루트는 생활지원사 콘솔로 이동. /m 휴대폰 화면, /demo 자동 시연.
import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AdminLayout from './components/layout/AdminLayout.jsx'
import ErrorBoundary from './components/layout/ErrorBoundary.jsx'
import Toast from './components/ui/Toast.jsx'
import GlobalTooltip from './components/ui/GlobalTooltip.jsx'
import { LangProvider } from './i18n/LangContext.jsx'

const OverviewPage = lazy(() => import('./pages/jam/OverviewPage.jsx'))
const RequestsPage = lazy(() => import('./pages/jam/RequestsPage.jsx'))
const MapPage = lazy(() => import('./pages/jam/MapPage.jsx'))
const PeoplePage = lazy(() => import('./pages/jam/PeoplePage.jsx'))
const PatternsPage = lazy(() => import('./pages/jam/PatternsPage.jsx'))
const NoticePage = lazy(() => import('./pages/jam/NoticePage.jsx'))
const DataPage = lazy(() => import('./pages/jam/DataPage.jsx'))
const DemoPage = lazy(() => import('./pages/demo/DemoPage.jsx'))
const mobile = () => import('./mobile/jamShells.jsx')
const MobileProviderLayout = lazy(() => mobile().then((m) => ({ default: m.MobileProviderLayout })))
const MobileStart = lazy(() => mobile().then((m) => ({ default: m.MobileStart })))
const ElderShell = lazy(() => mobile().then((m) => ({ default: m.ElderShell })))
const FamilyShell = lazy(() => mobile().then((m) => ({ default: m.FamilyShell })))
const elder = () => import('./mobile/elder/ElderScreens.jsx')
const ElderHome = lazy(() => elder().then((m) => ({ default: m.ElderHome })))
const ElderResult = lazy(() => elder().then((m) => ({ default: m.ElderResult })))
const ElderDone = lazy(() => elder().then((m) => ({ default: m.ElderDone })))
const ElderHistory = lazy(() => elder().then((m) => ({ default: m.ElderHistory })))
const family = () => import('./mobile/family/FamilyScreens.jsx')
const FamilyHome = lazy(() => family().then((m) => ({ default: m.FamilyHome })))
const FamilyRequest = lazy(() => family().then((m) => ({ default: m.FamilyRequest })))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

const BASENAME = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function App() {
  return (
    <LangProvider>
      <BrowserRouter basename={BASENAME} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ScrollToTop />
        <Toast />
        <GlobalTooltip />
        <ErrorBoundary>
          <Suspense fallback={<div className="min-h-screen bg-canvas" aria-busy="true" />}>
            <Routes>
              <Route index element={<Navigate to="/console" replace />} />
              <Route path="/console" element={<AdminLayout />}>
                <Route index element={<OverviewPage />} />
                <Route path="requests" element={<RequestsPage />} />
                <Route path="requests/:id" element={<RequestsPage />} />
                <Route path="map" element={<MapPage />} />
                <Route path="people" element={<PeoplePage />} />
                <Route path="people/:id" element={<PeoplePage />} />
                <Route path="patterns" element={<PatternsPage />} />
                <Route path="notice" element={<NoticePage />} />
                <Route path="data" element={<DataPage />} />
              </Route>
              <Route path="/demo" element={<DemoPage />} />
              <Route path="/m" element={<MobileProviderLayout />}>
                <Route index element={<MobileStart />} />
                <Route path="e" element={<ElderShell />}>
                  <Route index element={<ElderHome />} />
                  <Route path="check/:id" element={<ElderResult />} />
                  <Route path="done" element={<ElderDone />} />
                  <Route path="history" element={<ElderHistory />} />
                </Route>
                <Route path="g" element={<FamilyShell />}>
                  <Route index element={<FamilyHome />} />
                  <Route path="r/:id" element={<FamilyRequest />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/console" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </BrowserRouter>
    </LangProvider>
  )
}
