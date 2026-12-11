// 담당 어르신. 목록과 상세
import { useNavigate, useParams } from 'react-router-dom'
import { Phone } from 'lucide-react'
import PageShell from '../../components/miri/PageShell.jsx'
import { PageHeader, ListDetail, DetailSection, InfoRows, LinkRow } from '../../components/console/index.js'
import Button from '../../components/ui/Button.jsx'
import useJamStore from '../../store/useJamStore.js'
import { PEOPLE } from '../../lib/jam/seed.js'
import { isRisky, when, staffWord } from '../../lib/jam/select.js'
import { LevelChip } from './JamParts.jsx'

export default function PeoplePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const requests = useJamStore((s) => s.requests)
  const stat = (p) => {
    const rs = requests.filter((r) => r.personId === p.id)
    return { all: rs.length, risky: rs.filter(isRisky).length, todo: rs.filter((r) => r.staff.status === 'todo').length, rs }
  }
  const sorted = [...PEOPLE].sort((a, b) => stat(b).todo - stat(a).todo || stat(b).risky - stat(a).risky)
  const items = sorted.map((p) => {
    const s = stat(p)
    return { id: p.id, icon: <span className="type-strong">{p.name.slice(0, 1)}</span>, title: `${p.name}(${p.age}세)`, sub: `${p.dong}, ${p.family ? `${p.family.rel} 연결` : '가족 연결 없음'}`, trailing: s.todo ? `직접 확인 ${s.todo}건` : `위험 ${s.risky}건` }
  })
  const p = PEOPLE.find((x) => x.id === id) || sorted[0]
  const s = stat(p)
  return (
    <PageShell title="담당 어르신" hideHeader>
      <PageHeader title="담당 어르신" meta={`${PEOPLE.length}명`} />
      <ListDetail items={items} selectedId={p.id} onSelect={(x) => navigate(`/console/people/${x}`, { replace: true })} listLabel="담당 어르신">
        <DetailSection title={`${p.name}님`} action={<Button as="a" href={`tel:${p.phone.replace(/-/g, '')}`}><Phone size={18} aria-hidden="true" /> 전화</Button>}>
          <InfoRows rows={[
            { label: '나이', value: `${p.age}세` },
            { label: '사는 곳', value: `동해시 ${p.dong}`, note: p.alone ? '혼자 사심' : '가족과 함께 사심' },
            { label: '연락처', value: p.phone },
            { label: '가족', value: p.family ? `${p.family.rel} ${p.family.name}` : '연결 없음', note: p.family?.phone },
            { label: '확인한 문자', value: `${s.all}건`, note: `위험이나 의심 판정 ${s.risky}건` }
          ]} />
        </DetailSection>
        <DetailSection title="확인 기록">
          {s.rs.length === 0 ? <p className="type-body text-text-sec">확인한 문자가 없어요.</p> : (
            <ul className="-mx-3">
              {s.rs.map((r) => <li key={r.id} className="flex items-center gap-2"><LevelChip level={r.result.level} className="ml-3" /><LinkRow dense className="flex-1" to={`/console/requests/${r.id}`} title={when(r.at)} sub={r.result.catScam || r.result.label} value={staffWord(r)} /></li>)}
            </ul>
          )}
        </DetailSection>
      </ListDetail>
    </PageShell>
  )
}
