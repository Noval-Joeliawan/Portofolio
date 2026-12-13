import { useState } from "react";
import { Send } from "lucide-react";
import Section from "../components/Section";
import Button from "../components/Button";
import Socials from "../components/Socials";
import { useProfile } from "../hooks/useProfile";
import { profile as staticProfile } from "../data";

const fields = {
  name: ["Nama", 2],
  email: ["Email", 5],
  subject: ["Subjek", 3],
  message: ["Pesan", 10],
};
// Isi dari dashboard EmailJS. Kalau masih kosong, form memakai aplikasi email (mailto).
const EMAILJS = { serviceId: "service_kuz99mm", templateId: "template_jaakelh", publicKey: "GTPDxLUNrihvcMJRb" };
const ready = Object.values(EMAILJS).every(Boolean);
const empty = { name: "", email: "", subject: "", message: "" };

export default function Contact() {
  const { profile } = useProfile();
  const p = profile ?? staticProfile;
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    Object.entries(fields).forEach(([key, [label, min]]) => {
      if (form[key].trim().length < min)
        found[key] = `${label} minimal ${min} karakter.`;
    });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      found.email = "Masukkan email yang valid, contoh nama@email.com.";
    setErrors(found);
    setStatus("");
    const first = Object.keys(found)[0];
    if (first) return e.target.elements[first].focus();
    if (e.target.elements.website.value) return; // diisi bot, abaikan
    if (ready) return send();
    if (!p.email)
      return setStatus(
        "Pesan belum terkirim: alamat email tujuan belum diatur.",
      );
    const body = `${form.message}\n\n${form.name} (${form.email})`;
    window.location.href = `mailto:${p.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    setStatus(
      "Pesan belum terkirim. Selesaikan pengiriman di aplikasi email kamu.",
    );
  };

  const send = async () => {
    setSending(true);
    try {
      const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: EMAILJS.serviceId,
          template_id: EMAILJS.templateId,
          user_id: EMAILJS.publicKey,
          template_params: {
            name: form.name.trim(),
            email: form.email.trim(),
            subject: form.subject.trim(),
            message: form.message.trim(),
          },
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      setForm(empty);
      setStatus(
        "Pesan terkirim. Terima kasih, saya akan membalas lewat email.",
      );
    } catch {
      setStatus(
        `Pesan gagal terkirim. Coba lagi nanti atau kirim langsung ke ${p.email || "email saya"}.`,
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <Section
      id="contact"
      title="Let's Work Together"
      intro="Punya ide proyek, ingin berkolaborasi, atau sekadar berdiskusi soal teknologi? Mari terhubung."
    >
      <div className="contact">
        <Socials labels />
        <form className="glass card" onSubmit={submit} noValidate>
          {Object.entries(fields).map(([key, [label]]) => {
            const Tag = key === "message" ? "textarea" : "input";
            return (
              <label key={key} className={key}>
                {label}
                <Tag
                  name={key}
                  type={
                    Tag === "input"
                      ? key === "email"
                        ? "email"
                        : "text"
                      : undefined
                  }
                  rows={key === "message" ? 5 : undefined}
                  value={form[key]}
                  required
                  autoComplete={key === "name" || key === "email" ? key : "off"}
                  aria-invalid={!!errors[key]}
                  aria-describedby={errors[key] ? `${key}-error` : undefined}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
                {errors[key] && (
                  <span className="error" id={`${key}-error`}>
                    {errors[key]}
                  </span>
                )}
              </label>
            );
          })}
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: "absolute", left: "-9999px" }}
          />
          <Button type="submit" disabled={sending}>
            <Send size={16} />
            {sending ? "Mengirim..." : "Send Message"}
          </Button>
          <p role="status">{status}</p>
        </form>
      </div>
    </Section>
  );
}
