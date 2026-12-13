import { Download, User } from "lucide-react";
import Button from "../components/Button";
import Media from "../components/Media";
import Socials from "../components/Socials";
import { useProfile } from "../hooks/useProfile";
import { profile as staticProfile } from "../data";

const FALLBACK_ROLE = "Web Developer | Software Developer Enthusiast";
const FALLBACK_INTRO =
  "Saya pelajar SMK jurusan Rekayasa Perangkat Lunak yang tertarik pada pengembangan website, teknologi, dan software development.";

export default function Hero() {
  const { profile } = useProfile();
  // Selama data Supabase belum tiba, pakai data statis sebagai placeholder
  // agar tampilan tidak kosong — lalu otomatis diganti saat data dimuat.
  const p = profile ?? staticProfile;
  const cv = p.cv || "";

  return (
    <section id="home" className="hero">
      <div>
        <p className="greet">Hello, I'm</p>
        <h1>{p.name}</h1>
        <p className="role">{p.description || FALLBACK_ROLE}</p>
        <p className="intro">{p.about || FALLBACK_INTRO}</p>
        <div className="actions">
          <Button href={cv}>
            <Download size={16} />
            Download CV
          </Button>
          <Button href="#contact" variant="ghost">
            Contact Me
          </Button>
        </div>
        <Socials />
      </div>
      <div className="portrait">
        <div className="frame glass">
          <Media
            src={p.photo}
            alt={`Foto ${p.name}`}
            icon={User}
            label="Foto profil"
          />
        </div>
      </div>
    </section>
  );
}
