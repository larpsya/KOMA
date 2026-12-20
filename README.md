# KOMA PCD — Studio Pengolahan Citra Digital

Aplikasi web **Pengolahan Citra Digital (PCD)** yang berjalan 100% di sisi klien (browser) menggunakan **HTML, CSS, dan JavaScript (Canvas API)** dengan implementasi algoritma **manual per-piksel** tanpa library eksternal.

- **Nama:** Muhammad Rasya Fadilah
- **NPM:** `2517051047`
- **Mata Kuliah:** Pengolahan Citra Digital

---

## Cara Menjalankan

Aplikasi ini tidak memerlukan instalasi, build, atau backend server:

1. Buka folder `UAS-PCD`.
2. Klik dua kali [index.html](index.html) untuk membuka aplikasi di browser modern (Chrome, Edge, Firefox).

---

## Modul Pengolahan Citra

| Bab | Modul | Cakupan |
|---|---|---|
| **01** | **Konversi Warna** | RGB → Grayscale (*Luminosity, Average, Lightness*), RGB → Biner (*Manual & Otsu Otomatis*), RGB → HSV (*Komposit & per kanal*), RGB → YCbCr (*Komposit & per kanal*). |
| **02** | **Operasi Piksel** | Aritmetika (`+`, `−`, `×`, `÷` dengan Citra B atau skalar), Logika (`AND`, `OR`, `NOT`, `XOR`), Intensitas (*Brightness, Contrast, Image Negative*), dan Ambang (*Global/Otsu & Adaptive berbasis Integral Image*). |
| **03** | **Histogram Citra** | Analisis Histogram (*Grayscale, RGB, Normalisasi/PDF & kurva CDF*), Histogram Stretching (*dengan opsi persentil clipping*), dan Histogram Matching / Specification (*Citra B, Equalized, High-Key, Low-Key, High-Contrast*). |
| **04** | **Transformasi Geometri** | Translasi (`tx`, `ty`), Rotasi (*inverse mapping*, *Nearest / Bilinear*), Scaling (*kunci rasio aspek opsional*), dan Flipping (*Horizontal, Vertikal, Keduanya*). |
| **05** | **Perbaikan Citra** | **Perbaikan Kualitas Visual:** **Sharpening** (kernel 4-tetangga & 8-tetangga dengan kekuatan `α`), **Smoothing** (*Gaussian & Mean/Box* ukuran `3×3`, `5×5`, `7×7`), dan mode **Perbandingan 3-Panel: Sharpening vs Smoothing** lengkap dengan skor ketajaman (*Variansi Laplacian*), MSE, PSNR, MAE, serta matriks kernel live. |
| **06** | **Pemampatan Citra** | **Quantization (Lossy)** (`2`–`64` level, RGB/Grayscale, strip palet kuantisasi, bpp, MSE/PSNR), **Run-Length Encoding / RLE (Lossless)** (encode + decode terverifikasi `MSE = 0`, `PSNR = ∞`, sampel token `(nilai × panjang)`), dan mode **Perbandingan 3-Panel: Quantization vs RLE** dengan grafik ukuran byte / rasio kompresi. |

---

## Fitur Antarmuka & Analisis

- **5 Citra Sampel Bawaan + 3 Referensi** (dibangkitkan secara prosedural via Canvas, bebas CORS): *Kota Manga*, *Kabut Senja*, *Bentuk Solid*, *Gradien RGB*, dan *Uji Tekstur* — plus referensi *Masker*, *Pita Ref*, dan *KontrasRef*.
- **Unggah & Utilitas Citra:** Unggah Citra A & Citra B/Ref dari perangkat, tukar `A ↔ B`, teruskan hasil menjadi input baru (`Hasil → A`), dan unduh citra hasil sebagai PNG.
- **Mode Tampilan:** *Berdampingan* (2 panel, otomatis 3 panel pada mode perbandingan), *Geser A / B* (*split curtain* interaktif), dan *Fokus Hasil*.
- **Inspektor Piksel Real-Time:** Arahkan kursor ke kanvas untuk membaca koordinat `(x, y)`, nilai `RGB`, `Grayscale`, `Hue`, dan `Y`.
- **Panel Teori, Rumus & Analisis Dinamis:** Menampilkan konsep, rumus matematis, langkah metode, serta poin analisis otomatis sesuai hasil metrik aktif.
- **Tema Ganda:** *Kertas Manga* (default) dan *Tinta Gelap* (*dark mode*).

---

## Struktur Folder

```text
UAS2/
├── index.html               # Aplikasi utama KOMA PCD
├── DESIGN.md                # Spesifikasi sistem desain Manga Tankōbon & Screentone
├── README.md                # Dokumentasi proyek
├── css/
│   └── style.css            # Styling tema manga & tata letak responsif
├── js/
│   ├── samples.js           # Generator citra sampel prosedural
│   ├── algorithms.js        # Implementasi algoritma PCD manual per-piksel
│   ├── charts.js            # Grafik histogram & batang perbandingan
│   ├── theory.js            # Bank teori, rumus & analisis dinamis
│   └── app.js               # Pengontrol UI, state & interaksi kanvas
└── assets/
    ├── logo-koma-pcd.svg    # Logo vektor utama (terpasang di header)
    ├── favicon.svg          # Ikon tab browser
    ├── logo-concept-1-hanko.jpg
```

---

## Dokumen Pendukung

- [DESIGN.md](DESIGN.md) — Token warna, tipografi, border tinta sumi-e, pola screentone, dan aturan desain.