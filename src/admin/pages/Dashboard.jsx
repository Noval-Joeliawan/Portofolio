import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FolderGit2,
  Award,
  Layers,
  Wifi,
  WifiOff,
  ArrowRight,
} from 'lucide-react'
import { listAllProjects } from '../../services/projectsService'
import { listAllCertificates } from '../../services/certificatesService'
import { listAllSkills } from '../../services/skillsService'
import { isSupabaseConfigured } from '../../services/supabase'
import { StatCard, Loading, ErrorState, EmptyState } from '../components/Feedback'

function PubBadge({ on }) {
  return (
    <span className={`adm-badge ${on ? 'adm-badge-ok' : 'adm-badge-draft'}`}>
      {on ? 'Publik' : 'Draf'}
    </span>
  )
}

export default function Dashboard() {
  const [data, setData] = useState({ projects: [], certificates: [], skills: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [projects, certificates, skills] = await Promise.all([
        listAllProjects(),
        listAllCertificates(),
        listAllSkills(),
      ])
      setData({ projects, certificates, skills })
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  if (loading) return <Loading label="Memuat ringkasan dashboard…" />
  if (error)
    return (
      <ErrorState
        message={`Gagal memuat data: ${error.message}`}
        onRetry={load}
      />
    )

  const { projects, certificates, skills } = data
  const recentProjects = projects.slice(0, 5)
  const recentCerts = certificates.slice(0, 5)
  const connected = isSupabaseConfigured

  return (
    <>
      <div className="adm-page-head">
        <div>
          <h2>Dashboard</h2>
          <p>Ringkasan konten portofolio kamu.</p>
        </div>
      </div>

      <div className="adm-stat-grid">
        <StatCard icon={FolderGit2} label="Total Proyek" value={projects.length} />
        <StatCard icon={Award} label="Total Sertifikat" value={certificates.length} />
        <StatCard icon={Layers} label="Total Skills" value={skills.length} />
        <StatCard
          icon={connected ? Wifi : WifiOff}
          label="Koneksi Supabase"
          value={connected ? 'Terhubung' : 'Belum dikonfigurasi'}
          tone={connected ? 'ok' : 'warn'}
        />
      </div>

      <div className="adm-form-row" style={{ alignItems: 'stretch' }}>
        <div className="adm-card">
          <div className="adm-page-head" style={{ marginBottom: '.75rem' }}>
            <h3 style={{ fontSize: '1.05rem' }}>Proyek Terbaru</h3>
            <Link to="/admin/projects" className="adm-btn adm-btn-sm adm-btn-ghost">
              Kelola <ArrowRight size={14} />
            </Link>
          </div>
          {recentProjects.length === 0 ? (
            <EmptyState icon={FolderGit2} title="Belum ada proyek" message="Tambahkan proyek pertama kamu." />
          ) : (
            <ul style={{ display: 'grid', gap: '.5rem', listStyle: 'none', padding: 0, margin: 0 }}>
              {recentProjects.map((p) => (
                <li key={p.id} className="adm-row-info">
                  <FolderGit2 size={16} className="adm-muted" />
                  <div className="adm-row-text">
                    <strong>{p.title}</strong>
                    <small>Urutan #{p.display_order}</small>
                  </div>
                  <PubBadge on={p.is_published} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="adm-card">
          <div className="adm-page-head" style={{ marginBottom: '.75rem' }}>
            <h3 style={{ fontSize: '1.05rem' }}>Sertifikat Terbaru</h3>
            <Link to="/admin/certificates" className="adm-btn adm-btn-sm adm-btn-ghost">
              Kelola <ArrowRight size={14} />
            </Link>
          </div>
          {recentCerts.length === 0 ? (
            <EmptyState icon={Award} title="Belum ada sertifikat" message="Tambahkan sertifikat pertama kamu." />
          ) : (
            <ul style={{ display: 'grid', gap: '.5rem', listStyle: 'none', padding: 0, margin: 0 }}>
              {recentCerts.map((c) => (
                <li key={c.id} className="adm-row-info">
                  <Award size={16} className="adm-muted" />
                  <div className="adm-row-text">
                    <strong>{c.title}</strong>
                    <small>{c.issuer || 'Tanpa penerbit'}</small>
                  </div>
                  <PubBadge on={c.is_published} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
