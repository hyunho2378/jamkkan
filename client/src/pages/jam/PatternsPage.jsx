// 수법 사전. 판독 엔진의 13가지 유형과 진짜 확인 경로, 예시 문자, 최근 받은 문자
import { useState } from 'react'
import PageShell from '../../components/miri/PageShell.jsx'
import { PageHeader, ListDetail, DetailSection, LinkRow } from '../../components/console/index.js'
import useJamStore from '../../store/useJamStore.js'
import { CATS, SAMPLES, analyze } from '../../lib/jam/engine.js'
import { personOf, when, DAY } from '../../lib/jam/select.js'
import { Marked } from './JamParts.jsx'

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
    <PageShell title="사기 문자 종류" hideHeader>
      <PageHeader title="사기 문자 종류" meta={null} />
      <ListDetail items={items} selectedId={sel} onSelect={setSel} listLabel="사기 문자 종류">
        <DetailSection title={c.scam}>
          <p className="type-body text-text-pri">{c.verify}</p>
        </DetailSection>
        {sample && (
          <DetailSection title="사기 문자 내용">
            <Marked text={sample.text} ranges={sr.ranges} />
          </DetailSection>
        )}
        <DetailSection title="담당 어르신이 받은 같은 종류 문자">
          {recent.length === 0 ? <p className="type-body text-text-sec">담당 어르신이 받은 기록이 없어요.</p> : (
            <ul className="-mx-3">{recent.map((r) => { const p = personOf(r.personId); return <li key={r.id}><LinkRow dense to={`/console/requests/${r.id}`} title={p.name} sub={`${p.dong}, ${when(r.at)}`} /></li> })}</ul>
          )}
        </DetailSection>
      </ListDetail>
    </PageShell>
  )
}
