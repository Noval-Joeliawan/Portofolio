import Section from '../components/Section'
import Card from '../components/Card'
import { useProfile } from '../hooks/useProfile'
import { profile as staticProfile } from '../data'

export default function About() {
  const { profile } = useProfile()
  const p = profile ?? staticProfile
  const facts = [['Nama', p.name], ['Status', 'Student'], ['Jurusan', 'Rekayasa Perangkat Lunak (RPL)'], ['Fokus', 'Web Development']]

  return (
    <Section id="about" title="About Me">
      <div className="about">
        <p className="lead">Saya senang mempelajari teknologi baru dan terus mengembangkan kemampuan programming, terutama dalam membangun website dan software.</p>
        <Card as="dl">
          {facts.map(([k, v]) => <div className="fact" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </Card>
      </div>
    </Section>
  )
}
