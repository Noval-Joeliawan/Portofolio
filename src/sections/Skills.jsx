import {
  Code2,
  Database,
  Layers,
  GitBranch,
  Github,
  Terminal,
  Server,
  Figma,
  Cpu,
  CircuitBoard,
} from "lucide-react";
import Section from "../components/Section";
import { useSkills } from "../hooks/useSkills";

// Peta lama: nama skill → komponen (dipakai bila skill tidak punya icon di DB).
const icons = {
  MySQL: Database,
  Laravel: Layers,
  React: Layers,
  Bootstrap: Layers,
  "Tailwind CSS": Layers,
  Git: GitBranch,
  GitHub: Github,
  "Visual Studio Code": Terminal,
  XAMPP: Server,
  Laragon: Server,
  Figma,
  Blynk: Cpu,
  Wokwi: CircuitBoard,
};

// Peta nama komponen (string di DB) → komponen Lucide.
const iconByName = {
  Code2,
  Database,
  Layers,
  GitBranch,
  Github,
  Terminal,
  Server,
  Figma,
  Cpu,
  CircuitBoard,
};

export default function Skills() {
  const { skills } = useSkills();

  return (
    <Section
      id="skills"
      title="Skills"
      intro="Teknologi yang saya pelajari dan gunakan."
    >
      {Object.entries(skills).map(([group, list]) => (
        <div className="skill-row" key={group}>
          <h3>{group}</h3>
          <ul>
            {list.map((item) => {
              const name = typeof item === "string" ? item : item.name;
              const Icon =
                (item && item.icon && iconByName[item.icon]) ||
                icons[name] ||
                Code2;
              return (
                <li className="glass" key={name}>
                  <Icon size={18} aria-hidden="true" />
                  {name}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </Section>
  );
}
