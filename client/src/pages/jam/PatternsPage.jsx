// 수법 사전. 판독 엔진의 13가지 유형과 진짜 확인 경로, 예시 문자, 최근 받은 문자
import { useState } from 'react'
import PageShell from '../../components/miri/PageShell.jsx'
import { PageHeader, ListDetail, DetailSection, LinkRow } from '../../components/console/index.js'
import useJamStore from '../../store/useJamStore.js'
import { CATS, SAMPLES, analyze } from '../../lib/jam/engine.js'
import { personOf, when, DAY } from '../../lib/jam/select.js'
import { Marked } from './JamParts.jsx'

const SOURCES = [
  '출처: 경찰청 교통민원24, 사칭 문자사기 주의(2026. 11. 2.)',
  '출처: 한국인터넷진흥원, 스미싱 문자 신고 및 확인 방법(2025. 12. 9.)',
  '출처: 국민건강보험공단, 공단 사칭 범죄 주의 안내',
  '출처: 금융위원회, 스미싱 피해 예방수칙(2025. 1. 20.)'
]

export default function PatternsPage() {
  const requests = useJamStore((s) => s.requests)
  const from = Date.now() - 7 * DAY
  const keys = Object.keys(CATS)
  const countOf = (k) => requests.filter((r) => r.at >= from && r.result.category === k && r.result.level !== 'ok').length
  const ordered = [...keys].sort((a, b) => countOf(b) - countOf(a))
  const [sel, setSel] = useState(ordered[0])
  const c = CATS[sel]
  const sample = SAMPLES.find((s) => analyze(s.text)?.category === sel && analyze(s.text).level !== 'ok')
  const sr = sample && analyze(sample.text)
  const recent = requests.filter((r) => r.result.category === sel && r.result.level !== 'ok').slice(0, 6)
  const items = ordered.map((k) => ({ id: k, title: CATS[k].scam, sub: CATS[k].plain, trailing: `${countOf(k)}건` }))
  return (
    <PageShell title="수법 사전" hideHeader>
      <PageHeader title="수법 사전" meta={`${keys.length}가지`} />
      <ListDetail items={items} selectedId={sel} onSelect={setSel} listLabel="수법">
        <DetailSection title={c.scam}>
          <p className="type-body text-text-pri">{c.verify}</p>
        </DetailSection>
        {sample && (
          <DetailSection title="예시 문자">
            <Marked text={sample.text} ranges={sr.ranges} />
          </DetailSection>
        )}
        <DetailSection title="최근 받은 문자">
          {recent.length === 0 ? <p className="type-body text-text-sec">최근 기록 없음</p> : (
            <ul className="-mx-3">{recent.map((r) => { const p = personOf(r.personId); return <li key={r.id}><LinkRow dense to={`/console/requests/${r.id}`} title={p.name} sub={`${p.dong}, ${when(r.at)}`} /></li> })}</ul>
          )}
        </DetailSection>
        <DetailSection title="출처">
          <ul className="flex flex-col gap-1">{SOURCES.map((s) => <li key={s} className="type-body-sm text-text-sec">{s}</li>)}</ul>
        </DetailSection>
      </ListDetail>
    </PageShell>
  )
}
