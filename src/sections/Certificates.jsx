import { useEffect, useRef, useState } from 'react'
import { Award, X } from 'lucide-react'
import Section from '../components/Section'
import Card from '../components/Card'
import Button from '../components/Button'
import Media from '../components/Media'
import { useCertificates } from '../hooks/useCertificates'

export default function Certificates() {
  const { certificates, loading, error } = useCertificates()
  const [selected, setSelected] = useState(null)
  const dialog = useRef(null)
  useEffect(() => { if (selected) dialog.current.showModal() }, [selected])
  const close = () => dialog.current.close()
  const media = (c) => <Media src={c.image} alt={c.title} icon={Award} label="Gambar sertifikat" />

  return (
    <Section id="certificates" title="Certificates">
      {loading && certificates.length === 0 ? (
        <p className="intro">Memuat sertifikat…</p>
      ) : certificates.length === 0 ? (
        <p className="intro">Belum ada sertifikat yang dipublikasikan.</p>
      ) : (
        <div className="grid">
          {certificates.map((c) => (
            <Card key={c.id || c.title}>
              <button className="thumb" onClick={() => setSelected(c)} aria-label={`Preview ${c.title}`}>{media(c)}</button>
              <h3>{c.title}</h3>
              <p>{c.issuer}<br />{c.date}</p>
              <Button variant="ghost" onClick={() => setSelected(c)}>Lihat sertifikat</Button>
            </Card>
          ))}
        </div>
      )}
      {error && (
        <p className="intro" style={{ color: '#FFACB8' }}>
          Gagal memuat data terbaru dari server, menampilkan cadangan.
        </p>
      )}
      <dialog ref={dialog} className="modal glass" onClose={() => setSelected(null)}
        onClick={(e) => e.target === dialog.current && close()}>
        {selected && (
          <div>
            <button className="close" onClick={close} aria-label="Tutup"><X /></button>
            {media(selected)}
            <h3>{selected.title}</h3>
            <p>{[selected.issuer, selected.date].filter(Boolean).join(', ')}</p>
          </div>
        )}
      </dialog>
    </Section>
  )
}
