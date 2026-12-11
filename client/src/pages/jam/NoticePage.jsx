// 주의 안내 보내기. 왼쪽 작성, 오른쪽 실제 어르신 휴대폰 화면(같은 앱을 틀 안에 띄워 보낸 안내가 바로 뜸)
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageShell from '../../components/miri/PageShell.jsx'
import { PageHeader, Section, InfoRows } from '../../components/console/index.js'
import Button from '../../components/ui/Button.jsx'
import Input from '../../components/ui/Input.jsx'
import Textarea from '../../components/ui/Textarea.jsx'
import useJamStore from '../../store/useJamStore.js'
import useToast from '../../hooks/useToast.js'
import { DONGS, PEOPLE } from '../../lib/jam/seed.js'
import { byCategory, when } from '../../lib/jam/select.js'

const TEMPLATES = {
  parcel: { title: '택배 반송 문자 주의', body: '택배 주소가 틀렸다는 문자 속 주소는 누르지 마세요. 택배는 쇼핑몰 앱에서 확인해요.' },
  traffic: { title: '과태료 문자 주의', body: '경찰서 과태료 고지서는 종이 우편이나 모바일 전자고지서로 와요. 문자 속 주소는 누르지 마세요.' },
  family: { title: '자녀 사칭 문자 주의', body: '폰이 고장 났다며 돈이나 상품권을 보내 달라는 문자는 자녀 원래 번호로 먼저 전화해 확인해요.' },
  health: { title: '건강보험 환급 문자 주의', body: '환급금 문자 속 주소는 누르지 마세요. 궁금하면 1577-1000에 전화해요.' },
  toll: { title: '통행료 미납 문자 주의', body: '통행료 문자 속 주소는 누르지 마세요. 미납 통행료는 고속도로 통행료 누리집에서 직접 확인해요.' },
  ceremony: { title: '부고와 청첩장 문자 주의', body: '모르는 번호로 온 부고와 청첩장 주소는 누르지 말고 보낸 분께 전화로 확인해요.' }
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

export default function NoticePage() {
  const [params] = useSearchParams()
  const notices = useJamStore((s) => s.notices)
  const send = useJamStore((s) => s.sendNotice)
  const toast = useToast()
  const top = byCategory(useJamStore((s) => s.requests)).map((c) => c.key).filter((k) => TEMPLATES[k])
  const first = TEMPLATES[top[0] || 'parcel']
  const [to, setTo] = useState(params.get('to') || 'all')
  const [title, setTitle] = useState(first.title)
  const [body, setBody] = useState(first.body)
  const count = to === 'all' ? PEOPLE.length : PEOPLE.filter((p) => p.dong === to).length
  const submit = () => {
    send({ title, body, to })
    toast(`${count}명에게 보냈어요`, 'success')
  }
  return (
    <PageShell title="주의 문자 발송" hideHeader>
      <PageHeader title="주의 문자 발송" />
      <div className="grid min-w-0 gap-10 cq-lg:grid-cols-[minmax(0,1fr)_340px] cq-xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid min-w-0 content-start gap-8">
          <Section title="받는 분">
            <div role="radiogroup" aria-label="받는 분" className="flex flex-wrap gap-2">
              {['all', ...DONGS].map((d) => {
                const on = to === d
                return <button key={d} type="button" role="radio" aria-checked={on} onClick={() => setTo(d)} className={`inline-flex h-10 items-center rounded-sm px-3 type-body-sm font-bold ${on ? 'bg-primary text-text-inverse' : 'bg-subtle text-text-pri hover:bg-mute'}`}>{d === 'all' ? `전체 ${PEOPLE.length}명` : d}</button>
              })}
            </div>
          </Section>
          <Section title="사기 문자 종류 선택">
            <div className="flex flex-wrap gap-2">
              {Object.entries(TEMPLATES).map(([k, t]) => (
                <Button key={k} variant="secondary" size="sm" onClick={() => { setTitle(t.title); setBody(t.body) }}>{t.title}</Button>
              ))}
            </div>
          </Section>
          <Section title="주의 문자 내용">
            <div className="grid gap-4">
              <Input label="제목" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={30} />
              <Textarea label="내용" rows={4} value={body} onChange={(e) => setBody(e.target.value)} maxLength={120} />
              <div><Button onClick={submit} disabled={!title.trim() || !body.trim()}>{count}명에게 보내기</Button></div>
            </div>
          </Section>
          <Section title="보낸 주의 문자" count={notices.length}>
            <InfoRows rows={notices.map((n) => ({ key: n.id, label: when(n.at), value: n.title, note: `${n.to === 'all' ? '전체' : n.to} ${n.count}명` }))} />
          </Section>
        </div>
        <div className="min-w-0">
          <div className="sticky top-4 mx-auto w-[318px] overflow-hidden rounded-[44px] bg-text-pri p-2 shadow-lg">
            <div className="relative h-[655px] w-[302px] overflow-hidden rounded-[36px] bg-page">
              <iframe title="어르신 휴대폰 화면" src={`${BASE}/m/e?frame=0&platform=ios`} className="absolute left-0 top-0 h-[874px] w-[402px] origin-top-left scale-[0.75]" />
            </div>
          </div>
        </div>
      </div>
    </PageShell>
  )
}
