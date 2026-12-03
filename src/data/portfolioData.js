/**
 * Noval Joeliawan Portfolio — Persona 5 Data Store
 */

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export const PROJECTS = [
  {
    id: "proyek-1",
    category: "proyek",
    title: "Game Bomskuy",
    description:
      "Game interaktif berbasis web menggunakan HTML, CSS, dan JavaScript. Pemain harus menghindari bom yang terus bermunculan di layar permainan.",
    tags: ["HTML", "CSS", "JavaScript"],
    image: `${BASE}/assetporto/bomskuy.png`,
    demoUrl: "#",
    repoUrl: "https://github.com/Noval-Joeliawan",
  },
  {
    id: "proyek-2",
    category: "proyek",
    title: "Aplikasi Bill Splitter",
    description:
      "Aplikasi kalkulasi untuk membagi tagihan pembayaran secara akurat, cepat, dan adil antara beberapa orang.",
    tags: ["HTML", "CSS", "JavaScript"],
    image: `${BASE}/assetporto/split.png`,
    demoUrl: "#",
    repoUrl: "https://github.com/Noval-Joeliawan",
  },
  {
    id: "proyek-3",
    category: "proyek",
    title: "Game TetrIs",
    description:
      "Game susun balok klasik Tetris berbasis web dengan logika collision detection, skoring real-time, dan manipulasi grid.",
    tags: ["HTML", "CSS", "JavaScript"],
    image: `${BASE}/assetporto/Tetris.png`,
    demoUrl: "#",
    repoUrl: "https://github.com/Noval-Joeliawan",
  },
];

export const CERTIFICATES = [
  {
    id: "seed-12",
    category: "sertifikat",
    title: "Sertifikat FITCOM 4.0",
    description: "Juara 2 Web Programming FITCOM 4.0",
    image: `${BASE}/sertifikat/Sertifikat Fitcom.jpg`,
  },
  {
    id: "seed-1",
    category: "sertifikat",
    title: "Sertifikat Fiksi",
    description: "Juara 3 Tingkat Kabupaten Cabang Ajang Rencana Usaha Teknologi Digital",
    image: `${BASE}/sertifikat/Sertifikat Fiksi.jpg`,
  },
  {
    id: "seed-2",
    category: "sertifikat",
    title: "Sertifikat Gamelab",
    description: "Game Edukasi Construct",
    image: `${BASE}/sertifikat/Sertifikat Gamelab.jpg`,
  },
  {
    id: "seed-12",
    category: "sertifikat",
    title: "Sertifikat Mmo",
    description: "HTML Fundamentals",
    image: `${BASE}/sertifikat/Sertifikat Mmo.jpg`,
  },
  {
    id: "seed-3",
    category: "sertifikat",
    title: "Sertifikat Sololearn",
    description: "Introduction to HTML",
    image: `${BASE}/sertifikat/Sertifikat Sololearn 1.jpg`,
  },
  {
    id: "seed-4",
    category: "sertifikat",
    title: "Sertifikat Sololearn",
    description: "Introduction to CSS",
    image: `${BASE}/sertifikat/Sertifikat Sololearn 2.jpg`,
  },
  {
    id: "seed-5",
    category: "sertifikat",
    title: "Sertifikat Sololearn",
    description: "Introduction to JavaScript",
    image: `${BASE}/sertifikat/Sertifikat Sololearn 3.jpg`,
  },
  {
    id: "seed-6",
    category: "sertifikat",
    title: "Sertifikat Dicoding",
    description: "Belajar Dasar Pemrograman Web",
    image: `${BASE}/sertifikat/sertifikat dicoding 1.jpg`,
  },
  {
    id: "seed-7",
    category: "sertifikat",
    title: "Sertifikat Dicoding",
    description: "Belajar Dasar AI",
    image: `${BASE}/sertifikat/sertifikat dicoding 2.jpg`,
  },
  {
    id: "seed-8",
    category: "sertifikat",
    title: "Sertifikat Dicoding",
    description: "Financial Literacy",
    image: `${BASE}/sertifikat/sertifikat dicoding 3.jpg`,
  },
  {
    id: "seed-9",
    category: "sertifikat",
    title: "Sertifikat Dicoding",
    description: "Belajar Dasar Pengembangan Diri",
    image: `${BASE}/sertifikat/sertifikat dicoding 4.jpg`,
  },
  {
    id: "seed-10",
    category: "sertifikat",
    title: "Sertifikat Dicoding",
    description: "Belajar Dasar Pemrograman JavaScript",
    image: `${BASE}/sertifikat/sertifikat dicoding 5.jpg`,
  },
  {
    id: "seed-11",
    category: "sertifikat",
    title: "Sertifikat Dicoding",
    description: "Belajar Membuat Frontend Web untuk Pemula",
    image: `${BASE}/sertifikat/sertifikat dicoding 6.jpg`,
  },
];

export const SKILLS_LIST = [
  {
    name: "HTML",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg",
    delay: 50,
  },
  {
    name: "CSS",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg",
    delay: 100,
  },
  {
    name: "JAVASCRIPT",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
    delay: 150,
  },
  {
    name: "ARDUINO IDE",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/arduino/arduino-original.svg",
    delay: 200,
  },
  {
    name: "GITHUB",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
    delay: 250,
  },
  {
    name: "MYSQL",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
    delay: 300,
  },
  {
    name: "PHP",
    icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg",
    delay: 350,
  },
];

export const SKILL_METERS = [
  { name: "HTML5", percent: 85 },
  { name: "CSS3", percent: 75 },
  { name: "JAVASCRIPT", percent: 55 },
  { name: "PHP", percent: 40 },
  { name: "MYSQL", percent: 45 },
  { name: "GITHUB", percent: 60 },
];

export const SKILL_RADAR = [
  { name: "FRONTEND", sub: "HTML / CSS", v: 85 },
  { name: "LOGIC", sub: "JAVASCRIPT", v: 65 },
  { name: "BACKEND", sub: "PHP / SQL", v: 45 },
  { name: "TOOLS", sub: "GIT / GITHUB", v: 70 },
  { name: "UI / CREATIVITY", sub: "DESIGN SENSE", v: 80 },
];

export const JRPG_DIALOGUES = [
  "Yo! Aku Noval Joeliawan, pelajar SMK Krian 1 Sidoarjo. Selamat datang di markas rahasiaku!",
  "Perjalanan codingku dimulai dari HTML dan CSS. Dari situ aku jatuh cinta sama dunia web development.",
  "Sekarang aku lagi mendalami JavaScript sambil bikin proyek kecil: game Bomskuy, Bill Splitter, sampai Tetris.",
  "Tujuanku jadi developer kreatif yang bikin website bermanfaat. Yuk, intip proyek-proyekku!",
];

export const TIMELINE_EVENTS = [
  {
    year: "2025 - SEKARANG",
    title: "Memasuki SMK Krian 1 Sidoarjo",
    desc: "Masuk jurusan Rekayasa Perangkat Lunak / Teknologi Informasi dan mulai fokus mendalami web architecture.",
  },
  {
    year: "2025",
    title: "Sertifikasi Dicoding, Sololearn & Mimo",
    desc: "Menyelesaikan serangkaian modul intensif frontend, fundamental JavaScript, CSS modern, dan dasar-dasar kecerdasan buatan.",
  },
  {
    year: "2024",
    title: "Eksplorasi Web Development",
    desc: "Mempelajari dasar HTML5 semantik, CSS Flexbox/Grid, animasi visual, dan DOM manipulation secara mandiri.",
  },
  {
    year: "2023",
    title: "Awal Ketertarikan Coding",
    desc: "Mulai bereksperimen dengan logika dasar pemrograman komputer dan pemecahan masalah algoritma.",
  },
];

export const PLAYLIST = [
  {
    title: "Color Your Night",
    artist: "Lotus Juice, Azumi Takahashi",
    src: `${BASE}/assetporto/music/cyn.mp3`,
  },
  {
    title: "Fly-Day Chinatown",
    artist: "Yasuha",
    src: `${BASE}/assetporto/music/flyday.mp3`,
  },
  {
    title: "アイドル",
    artist: "YOASOBI",
    src: `${BASE}/assetporto/music/idol.mp3`,
  },
  {
    title: "廻廻奇譚",
    artist: "Eve",
    src: `${BASE}/assetporto/music/kaikitan.mp3`,
  },
  {
    title: "Phantom",
    artist: " Shoji Meguro ",
    src: `${BASE}/assetporto/music/phantom.mp3`,
  },
];
