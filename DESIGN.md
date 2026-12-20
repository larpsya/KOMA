---
version: "1.0"
name: KomaPCD-Manga-Design-System
baseReferences:
  - wired (strict monochrome black-ink on white paper editorial discipline)
  - openai (high-contrast paper stage letting visual media carry every chromatic note)
  - posthog (playful framed bordered cards on warm paper canvas with purposeful accent ink)
description: |
  Sistem desain bertema Manga Tankōbon Editorial untuk Koma PCD (Studio Pengolahan Citra Digital).
  Menggabungkan disiplin cetak monokrom tinta-di-atas-kertas dari Wired & OpenAI dengan kartu berbingkai
  tegas ala PostHog, lalu menerjemahkannya ke bahasa visual komik Jepang: kertas manuskrip ivory,
  garis panel tinta sumi-e tebal (2.5px-3px), bayangan offset solid tanpa blur (hard drop shadow),
  pola screentone halftone di margin, cap merah hanko, dan penanda sorotan kuning stabilo.
  90% antarmuka dijaga tetap netral hitam-putih agar citra hasil olahan selalu menjadi fokus utama.

colors:
  paper: "#FAF7F0"           # Kertas manuskrip manga (canvas utama)
  paper-pure: "#FFFFFF"      # Panel putih bersih (area konten & kanvas citra)
  paper-tint: "#F0ECE1"      # Permukaan sekunder / kontrol / strip
  paper-dark: "#E5E0D3"      # Garis pembagi lembut / latar header input
  ink: "#0D0D0D"             # Tinta sumi-e utama (teks, bingkai panel, shadow)
  ink-soft: "#262626"        # Teks paragraf utama
  ink-muted: "#57534E"       # Label sekunder, metadata, keterangan
  ink-light: "#78716C"       # Placeholder & garis tipis halftone
  accent-hanko: "#E63946"    # Cap merah hanko (logo, indikator aktif, aksi penting)
  accent-hanko-dark: "#C1121F"
  accent-marker: "#FFD60A"   # Stabilo kuning manga (sorotan bab aktif & badge)
  accent-cyan: "#0077B6"     # Biru blueprint teknis (saluran perbandingan & rumus)
  accent-cyan-soft: "#E0F2FE"
  accent-green: "#15803D"    # Status lossless / optimal
  accent-green-soft: "#DCFCE7"
  accent-amber: "#B45309"    # Catatan analisis / warning kuantisasi
  accent-amber-soft: "#FEF3C7"
  # Tema Gelap (Nocturne Ink — opsional lewat toggle)
  dark-paper: "#121214"
  dark-panel: "#1B1B1F"
  dark-tint: "#25252B"
  dark-ink: "#F5F2EB"
  dark-muted: "#A8A29E"

typography:
  display: "'Archivo Black', 'Space Grotesk', sans-serif"
  heading: "'Space Grotesk', 'IBM Plex Sans', sans-serif"
  body: "'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif"
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace"
  scale:
    logo: "22px / 1.0 / -0.03em (Archivo Black, uppercase)"
    panel-title: "24px / 1.1 / -0.02em (Archivo Black)"
    section: "15px / 1.25 / 0.02em (Space Grotesk 700, uppercase)"
    body: "14px / 1.55 (IBM Plex Sans 400)"
    label: "12px / 1.2 / 0.04em (Space Grotesk 700, uppercase)"
    kicker: "11px / 1.1 / 0.12em (JetBrains Mono 700, uppercase)"
    metric: "18px / 1.1 (JetBrains Mono 700, tabular-nums)"

borders:
  panel: "2.5px solid #0D0D0D"
  heavy: "3px solid #0D0D0D"
  inner: "2px solid #0D0D0D"
  hairline: "1.5px dashed #78716C"

radius:
  none: "0px"      # Panel utama komik & bingkai citra
  xs: "2px"        # Badge, tag, input kecil
  sm: "4px"        # Tombol aksi & kontrol
  pill: "9999px"   # Toggle & dot indikator

elevation:
  panel: "4px 4px 0 #0D0D0D"
  panel-lg: "6px 6px 0 #0D0D0D"
  button: "2.5px 2.5px 0 #0D0D0D"
  button-hover: "4px 4px 0 #0D0D0D"
  button-active: "0px 0px 0 #0D0D0D"   # Efek tombol tertekan ke kertas
  none: "none"

patterns:
  screentone-bg: "radial-gradient(rgba(13,13,13,0.12) 1px, transparent 1px) 0 0 / 8px 8px"
  screentone-dense: "radial-gradient(rgba(13,13,13,0.20) 1.2px, transparent 1.2px) 0 0 / 6px 6px"
  speedlines-stripe: "repeating-linear-gradient(-45deg, transparent, transparent 6px, rgba(13,13,13,0.06) 6px, rgba(13,13,13,0.06) 10px)"

layout:
  container: "max-width 1480px, gutter 18px-24px"
  header: "Brand & quick source controls on left; framed Identity Card (logo mark + nama + NPM) di kanan atas"
  chapter-bar: "6 menu bab bernomor (01..06) dengan label bersih tanpa kata Wajib/Pilihan/Bonus/Opsional"
  workspace: "2-kolom desktop (340px panel kontrol kiri + 1fr area panel manga utama)"
  stage: "Grid adaptif 1 / 2 / 3 panel citra + mode Before/After Split Curtain + Panel Teori & Analisis"

guardrails:
  dos:
    - Gunakan bingkai tinta solid 2.5px dan shadow offset tanpa blur di seluruh panel utama.
    - Pertahankan kontras tinggi (hitam di atas kertas ivory) agar citra digital tampil akurat tanpa bias warna UI.
    - Gunakan istilah alami bab/modul (Konversi Warna, Operasi Piksel, Histogram Citra, Transformasi Geometri, Perbaikan Citra, Pemampatan Citra).
    - Gunakan tabular-nums untuk seluruh metrik kuantitatif (MSE, PSNR, byte, rasio kompresi, koordinat piksel).
  donts:
    - Jangan menggunakan drop shadow blur ala Material/Glassmorphism atau gradien pelangi dekoratif.
    - Jangan menutupi area kanvas citra dengan pola screentone atau teks dekoratif.
