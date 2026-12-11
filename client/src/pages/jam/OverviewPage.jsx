// 오늘의 현황. 미리 현황판 구조: 머리, 상태 띠, 숫자 흐름, 세 칸 대시보드
import clsx from 'clsx'
import { Link, useNavigate } from 'react-router-dom'
import PageShell from '../../components/miri/PageShell.jsx'
import { PageHeader, StatusBand, NumberFlow, Section, LinkRow, SummaryRows } from '../../components/console/index.js'
import VillageBars from '../../components/dashboard/VillageBars.jsx'
import Button from '../../components/ui/Button.jsx'
import useJamStore from '../../store/useJamStore.js'
import { overview, byDong, byCategory, todo, personOf, when, staffWord } from '../../lib/jam/select.js'
import { PEOPLE } from '../../lib/jam/seed.js'
import { todayLabel } from '../../lib/todayLabel.js'
import { LevelChip } from './JamParts.jsx'

export default function OverviewPage() {
  const requests = useJamStore((s) => s.requests)
  const navigate = useNavigate()
  const o = overview(requests)
  const dongs = byDong(requests)
  const cats = byCategory(requests).slice(0, 6)
  const todos = todo(requests).slice(0, 7)
  const recent = requests.slice(0, 6)
  const withFamily = PEOPLE.filter((p) => p.family).length
  const alone = PEOPLE.filter((p) => p.alone).length
  return (
    <PageShell title="오늘 확인 현황" hideHeader className="flex h-full min-h-fit flex-col">
      <PageHeader title="오늘 확인 현황" meta={todayLabel()} />
      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <StatusBand tag={o.todo > 0 ? `직접 확인 ${o.todo}건` : '직접 확인 0건'} tone={o.todo > 0 ? 'danger' : 'primary'}
          action={<Button as={Link} to="/console/requests">확인 요청함</Button>}>
          {o.todo > 0 ? `위험한데 가족 답이 없는 요청 ${o.todo}건${o.clicked ? `, 이미 누른 어르신 ${o.clicked}명` : ''}` : '모든 위험 문자에 가족 답장 완료'}
        </StatusBand>
        <NumberFlow cards items={[
          { label: '오늘 확인한 문자', value: o.today, unit: '건' },
          { label: '위험이나 의심 판정', value: o.risky, unit: '건', tone: o.risky ? 'danger' : undefined },
          { label: '가족이 답함', value: o.replied, unit: '건' },
          { label: '생활지원사 확인 필요', value: o.todo, unit: '건', tone: o.todo ? 'danger' : undefined }
        ]} />
        <div className={clsx('grid min-w-0 gap-x-10 gap-y-8',
          "cq-lg:[grid-template-columns:minmax(0,1fr)_22rem]",
          "cq-xl:[grid-template-columns:17rem_minmax(0,1fr)_24rem]")}>
          <div className="order-2 grid min-w-0 content-start gap-6 cq-xl:order-1">
            <Section tone="surface" dense id="ov-cat" title="지난 7일 사기 문자 종류" className="!p-6">
              <SummaryRows rows={cats.map((c) => ({ key: c.key, label: c.name, value: `${c.n}건` }))} />
              <Link to="/console/patterns" className="mt-2 inline-flex min-h-8 items-center type-strong text-primary-text hover:underline">사기 문자 종류</Link>
            </Section>
            <Section tone="surface" dense id="ov-people" title="담당 어르신" className="!p-6">
              <SummaryRows rows={[
                { label: '담당', value: `${PEOPLE.length}명` },
                { label: '가족 연결', value: `${withFamily}명` },
                { label: '가족 연결 없음', value: `${PEOPLE.length - withFamily}명`, tone: 'danger' },
                { label: '혼자 사심', value: `${alone}명` }
              ]} />
            </Section>
          </div>
          <div className="order-1 grid min-w-0 content-start gap-10 cq-xl:order-2">
            <Section id="ov-dong" title="동별 위험 문자" count="지난 7일" action={<Link to="/console/map" className="inline-flex min-h-7 items-center type-strong text-primary-text hover:underline">동별 지도</Link>}>
              <VillageBars rows={dongs} ariaLabel={`동별 위험 문자: ${dongs.map((d) => `${d.name} ${d.value}건`).join(', ')}`} className="h-[200px]" />
            </Section>
            <Section id="ov-recent" title="어르신이 확인한 문자" action={<Link to="/console/requests" className="inline-flex min-h-7 items-center type-strong text-primary-text hover:underline">모두 보기</Link>}>
              <ul className="-mx-3">
                {recent.map((r) => {
                  const p = personOf(r.personId)
                  return <li key={r.id} className="flex items-center gap-3 pl-3"><LevelChip level={r.result.level} /><LinkRow dense className="flex-1" to={`/console/requests/${r.id}`} title={p.name} sub={`${p.dong}, ${when(r.at)}, ${r.result.catScam || r.result.label}`} value={staffWord(r)} /></li>
                })}
              </ul>
            </Section>
          </div>
          <div className="order-3 grid min-w-0 content-start gap-6">
            <Section id="ov-todo" title="생활지원사가 확인할 요청" count={o.todo}>
              {todos.length === 0 ? <p className="type-body text-text-sec">생활지원사가 확인할 요청이 없어요.</p> : (
                <ul className="-mx-3">
                  {todos.map((r) => {
                    const p = personOf(r.personId)
                    return <li key={r.id}><LinkRow dense to={`/console/requests/${r.id}`} title={`${p.name}`} sub={`${p.dong}, ${when(r.at)}, ${r.result.catScam || r.result.label}`} value={staffWord(r)} tone="danger" /></li>
                  })}
                </ul>
              )}
              {o.todo > todos.length && <Button variant="secondary" className="mt-3" onClick={() => navigate('/console/requests')}>모두 보기</Button>}
            </Section>
          </div>
        </div>
      </div>
    </PageShell>
  )
}
