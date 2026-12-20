import Section from '../components/Section'
import Card from '../components/Card'
import { profile } from '../data'

const facts = [['Nama', profile.name], ['Status', 'Student'], ['Jurusan', 'Rekayasa Perangkat Lunak (RPL)'], ['Fokus', 'Web Development']]

export default function About() {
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
