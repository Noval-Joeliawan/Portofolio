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
import { skills } from "../data";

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

export default function Skills() {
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
            {list.map((name) => {
              const Icon = icons[name] || Code2;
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
