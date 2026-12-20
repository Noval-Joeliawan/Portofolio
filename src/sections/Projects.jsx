import { ExternalLink, Github } from 'lucide-react'
import Section from '../components/Section'
import Card from '../components/Card'
import Button from '../components/Button'
import Media from '../components/Media'
import { projects } from '../data'

export default function Projects() {
  return (
    <Section id="projects" title="Projects" intro="Contoh placeholder, siap diganti dengan proyek asli.">
      <div className="grid">
        {projects.map((p) => (
          <Card key={p.title}>
            <Media src={p.image} alt={`Preview ${p.title}`} label="Preview proyek" />
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <ul className="tags">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
            <div className="actions">
              <Button href={p.demo}><ExternalLink size={16} />Live Demo</Button>
              <Button href={p.source} variant="ghost"><Github size={16} />Source Code</Button>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  )
}
