// 확인 요청함. 미리 목록과 상세 구조(ListDetail). 왼쪽 목록, 오른쪽 결론, 할 일, 근거
import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Phone, Home } from 'lucide-react'
import PageShell from '../../components/miri/PageShell.jsx'
import { PageHeader, ListDetail, DetailSection, InfoRows, StatusBand } from '../../components/console/index.js'
import SegmentControl from '../../components/ui/SegmentControl.jsx'
import Button from '../../components/ui/Button.jsx'
import useJamStore from '../../store/useJamStore.js'
import { isRisky, personOf, when, staffWord, todo } from '../../lib/jam/select.js'
import { LevelChip, LevelIcon, Marked, VerdictBand } from './JamParts.jsx'

const FILTERS = [
  { value: 'todo', label: '챙길 요청' },
  { value: 'risky', label: '위험과 의심' },
  { value: 'all', label: '전체' }
]

export default function RequestsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const requests = useJamStore((s) => s.requests)
  const staffAction = useJamStore((s) => s.staffAction)
  const [filter, setFilter] = useState('todo')
  const list = useMemo(() => {
    if (filter === 'todo') return todo(requests)
    if (filter === 'risky') return requests.filter(isRisky)
    return requests
  }, [requests, filter])
  const selId = id && list.some((r) => r.id === id) ? id : list[0]?.id
  const req = requests.find((r) => r.id === (id || selId))
  const items = list.map((r) => {
    const p = personOf(r.personId)
    return { id: r.id, icon: <LevelIcon level={r.result.level} />, title: `${p.name}, ${p.dong}`, sub: `${when(r.at)}, ${r.result.catScam || r.result.label}`, chip: <span className="shrink-0 type-body-sm text-text-sec">{staffWord(r)}</span> }
  })
  const p = req && personOf(req.personId)
  const counts = { todo: todo(requests).length, risky: requests.filter(isRisky).length, all: requests.length }
  return (
    <PageShell title="확인 요청함" hideHeader>
      <PageHeader title="확인 요청함" action={<SegmentControl label="보기" value={filter} onChange={setFilter} items={FILTERS.map((f) => ({ ...f, label: `${f.label} ${counts[f.value]}` }))} />} />
      {list.length === 0 ? <StatusBand tag="이상 없음" tone="primary">챙길 요청 없음</StatusBand> : (
        <ListDetail items={items} selectedId={req?.id} onSelect={(x) => navigate(`/console/requests/${x}`, { replace: true })} listLabel="확인 요청">
          {req && (
            <>
              <DetailSection title="결론">
                <VerdictBand result={req.result} />
                {req.clicked && <p className="mt-3 type-body-strong text-danger-text">{req.clicked === 'entered' ? '어르신이 정보를 넣었다고 알림, 오늘 안에 통신사와 은행 확인 필요' : '어르신이 링크를 열었다고 알림, 설치된 앱 확인 필요'}</p>}
              </DetailSection>
              <DetailSection title="할 일" action={req.staff.status === 'done' ? <LevelChip level="ok" /> : null}>
                {req.staff.status === 'done' ? (
                  <p className="type-body text-text-pri">{req.staff.action} 완료, {when(req.staff.at)}</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    <Button as="a" href={`tel:${p.phone.replace(/-/g, '')}`} onClick={() => staffAction(req.id, '전화로 확인')}><Phone size={18} aria-hidden="true" /> 어르신께 전화 {p.phone}</Button>
                    <Button variant="secondary" onClick={() => staffAction(req.id, '방문해서 확인')}><Home size={18} aria-hidden="true" /> 방문해서 확인</Button>
                    {p.family && <Button variant="ghost" as="a" href={`tel:${p.family.phone.replace(/-/g, '')}`}>{p.family.rel} {p.family.name}님께 전화</Button>}
                  </div>
                )}
              </DetailSection>
              <DetailSection title="받은 문자">
                <Marked text={req.text} ranges={req.result.ranges} />
              </DetailSection>
              <DetailSection title="근거">
                <InfoRows rows={[
                  { label: '어르신', value: `${p.name}(${p.age}세), ${p.dong}`, note: p.alone ? '혼자 사심' : undefined },
                  { label: '받은 때', value: when(req.at), note: req.source },
                  { label: '가족', value: p.family ? `${p.family.rel} ${p.family.name}` : '연결 없음', note: req.family.status === 'replied' ? `답장: ${req.family.reply}` : req.family.status === 'waiting' ? '답장 기다림' : '보내지 않음' },
                  ...req.result.reasons.map((x, i) => ({ key: `r${i}`, label: i === 0 ? '판단 이유' : '', value: x })),
                  req.result.verify && { label: '진짜 확인 경로', value: req.result.verify }
                ]} />
              </DetailSection>
            </>
          )}
        </ListDetail>
      )}
    </PageShell>
  )
}
