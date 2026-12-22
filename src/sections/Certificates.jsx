import { useEffect, useRef, useState } from 'react'
import { Award, ExternalLink, X } from 'lucide-react'
import Section from '../components/Section'
import Button from '../components/Button'
import Media from '../components/Media'
import CertificateCoverflow from '../components/CertificateCoverflow'
import { certificates } from '../data'
import '../styles/certificates.css'

export default function Certificates() {
  const [selected, setSelected] = useState(null)
  const dialog = useRef(null)

  useEffect(() => {
    const el = dialog.current
    if (!el) return
    if (selected && !el.open) {
      el.showModal()
    }
  }, [selected])

  const close = () => {
    dialog.current?.close()
  }

  return (
    <Section id="certificates" title="Certificates">
      <CertificateCoverflow
        items={certificates}
        onPreview={setSelected}
        paused={Boolean(selected)}
      />

      <dialog
        ref={dialog}
        className="modal glass cert-modal"
        onClose={() => setSelected(null)}
        onClick={(e) => e.target === dialog.current && close()}
      >
        {selected && (
          <div className="cert-modal-body">
            <div className="cert-modal-head">
              <span className="cert-counter">{selected.issuer}</span>
              <button type="button" className="close" onClick={close} aria-label="Tutup">
                <X size={20} />
              </button>
            </div>
            <Media src={selected.image} alt={selected.title} icon={Award} label="Gambar sertifikat" />
            <h3>{selected.title}</h3>
            <p>{[selected.issuer, selected.date].filter(Boolean).join(', ')}</p>
            {selected.credentialId && <p>Credential ID: {selected.credentialId}</p>}
            {selected.description && <p>{selected.description}</p>}
            {selected.credentialUrl && (
              <div className="cert-actions" style={{ justifyContent: 'flex-start' }}>
                <Button variant="ghost" href={selected.credentialUrl}>
                  <span>Lihat kredensial</span>
                  <ExternalLink size={15} aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </Section>
  )
}
