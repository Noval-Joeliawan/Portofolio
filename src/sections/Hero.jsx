import { Download, User } from "lucide-react";
import Button from "../components/Button";
import Media from "../components/Media";
import Socials from "../components/Socials";
import { profile } from "../data";

// Link share Google Drive diubah menjadi link unduh langsung
const driveId = (profile.cv || "").match(
  /drive\.google\.com\/file\/d\/([\w-]+)/,
)?.[1];
const cv = profile.cv || "";

export default function Hero() {
  return (
    <section id="home" className="hero">
      <div>
        <p className="greet">Hello, I'm</p>
        <h1>{profile.name}</h1>
        <p className="role">
          Front-End Developer | Software Engineering Student
        </p>
        <p className="intro">
          Saya pelajar SMK jurusan Rekayasa Perangkat Lunak yang tertarik pada
          pengembangan website, teknologi, dan software development.
        </p>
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
            src={profile.photo}
            alt={`Foto ${profile.name}`}
            icon={User}
            label="Foto profil"
          />
        </div>
      </div>
    </section>
  );
}
