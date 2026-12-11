import { useState } from 'react'
import { Send } from 'lucide-react'
import Section from '../components/Section'
import Button from '../components/Button'
import Socials from '../components/Socials'
import { profile } from '../data'

const fields = { name: ['Nama', 2], email: ['Email', 5], subject: ['Subjek', 3], message: ['Pesan', 10] }
const empty = { name: '', email: '', subject: '', message: '' }

export default function Contact() {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const found = {}
    Object.entries(fields).forEach(([key, [label, min]]) => {
      if (form[key].trim().length < min) found[key] = `${label} minimal ${min} karakter.`
    })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) found.email = 'Masukkan email yang valid, contoh nama@email.com.'
    setErrors(found)
    setStatus('')
    const first = Object.keys(found)[0]
    if (first) return e.target.elements[first].focus()
    if (!profile.email) return setStatus('Pesan belum terkirim: alamat email tujuan belum diatur.')
    const body = `${form.message}\n\n${form.name} (${form.email})`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`
    setStatus('Pesan belum terkirim. Selesaikan pengiriman di aplikasi email kamu.')
  }

  return (
    <Section id="contact" title="Let's Work Together" intro="Punya ide proyek, ingin berkolaborasi, atau sekadar berdiskusi soal teknologi? Mari terhubung.">
      <div className="contact">
        <Socials labels />
        <form className="glass card" onSubmit={submit} noValidate>
          {Object.entries(fields).map(([key, [label]]) => {
            const Tag = key === 'message' ? 'textarea' : 'input'
            return (
              <label key={key} className={key}>
                {label}
                <Tag name={key} type={Tag === 'input' ? (key === 'email' ? 'email' : 'text') : undefined}
                  rows={key === 'message' ? 5 : undefined} value={form[key]} required
                  autoComplete={key === 'name' || key === 'email' ? key : 'off'}
                  aria-invalid={!!errors[key]} aria-describedby={errors[key] ? `${key}-error` : undefined}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                {errors[key] && <span className="error" id={`${key}-error`}>{errors[key]}</span>}
              </label>
            )
          })}
          <Button type="submit"><Send size={16} />Send Message</Button>
          <p role="status">{status}</p>
        </form>
      </div>
    </Section>
  )
}
