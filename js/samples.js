/* ============================================================
   KOMA PCD — Generator Citra Sampel Prosedural (Bebas CORS)
   ============================================================ */
(function () {
  const SAMPLE_W = 480;
  const SAMPLE_H = 340;

  function makeCanvas(w = SAMPLE_W, h = SAMPLE_H) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }

  function clampByte(v) {
    return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
  }

  function drawCityManga() {
    const c = makeCanvas();
    const ctx = c.getContext('2d');

    // Langit gradien hangat senja ala panel komik berwarna
    const sky = ctx.createLinearGradient(0, 0, 0, 230);
    sky.addColorStop(0, '#1d3557');
    sky.addColorStop(0.52, '#457b9d');
    sky.addColorStop(0.84, '#f4a261');
    sky.addColorStop(1, '#ffe599');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, c.width, c.height);

    // Matahari besar merah hanko
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(335, 118, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Garis sinar kecepatan halus dari matahari
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(335 + Math.cos(a) * 66, 118 + Math.sin(a) * 66);
      ctx.lineTo(335 + Math.cos(a) * 185, 118 + Math.sin(a) * 185);
      ctx.stroke();
    }
    ctx.restore();

    // Awan komik datar
    ctx.fillStyle = '#faf7f0';
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 2;
    [
      [55, 78, 92, 22],
      [120, 56, 68, 16],
      [210, 96, 76, 18]
    ].forEach(([x, y, w, h]) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
      ctx.stroke();
    });

    // Siluet gedung berlapis
    const buildings = [
      { x: 0, w: 62, h: 175, fill: '#264653' },
      { x: 58, w: 48, h: 132, fill: '#2b2d42' },
      { x: 102, w: 66, h: 205, fill: '#1f2937' },
      { x: 164, w: 54, h: 145, fill: '#334155' },
      { x: 214, w: 72, h: 185, fill: '#111827' },
      { x: 282, w: 50, h: 120, fill: '#374151' },
      { x: 328, w: 64, h: 162, fill: '#1e293b' },
      { x: 388, w: 92, h: 218, fill: '#0f172a' }
    ];

    buildings.forEach((b, idx) => {
      const top = c.height - b.h;
      ctx.fillStyle = b.fill;
      ctx.fillRect(b.x, top, b.w, b.h);
      ctx.strokeStyle = '#0d0d0d';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(b.x, top, b.w, b.h);

      // Jendela grid
      for (let wy = top + 14; wy < c.height - 52; wy += 18) {
        for (let wx = b.x + 8; wx < b.x + b.w - 10; wx += 14) {
          const lit = ((wx * 7 + wy * 3 + idx * 11) % 5) < 2;
          ctx.fillStyle = lit ? '#ffd60a' : 'rgba(255,255,255,0.12)';
          ctx.fillRect(wx, wy, 7, 10);
        }
      }
    });

    // Gerbang Torii aksen merah di foreground
    ctx.fillStyle = '#e63946';
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 2.5;
    ctx.fillRect(156, 224, 18, 116);
    ctx.strokeRect(156, 224, 18, 116);
    ctx.fillRect(284, 224, 18, 116);
    ctx.strokeRect(284, 224, 18, 116);
    ctx.fillRect(128, 212, 202, 16);
    ctx.strokeRect(128, 212, 202, 16);
    ctx.fillRect(142, 240, 174, 12);
    ctx.strokeRect(142, 240, 174, 12);

    // Strip trotoar bawah & aksen teks panel
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(0, 314, c.width, 26);
    ctx.fillStyle = '#faf7f0';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('KOMA-01 // TOKYO DUSK · TEST IMAGE', 16, 332);

    // Pita kuning screentone di sudut kiri atas
    ctx.fillStyle = '#ffd60a';
    ctx.fillRect(14, 14, 118, 26);
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, 118, 26);
    ctx.fillStyle = '#0d0d0d';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('PANEL UJI #01', 24, 31);

    return ctx.getImageData(0, 0, c.width, c.height);
  }

  function drawLowContrastLandscape() {
    const c = makeCanvas();
    const ctx = c.getContext('2d');

    // Sengaja dibuat berkontras rendah agar cocok untuk Histogram Stretching & Matching
    const bg = ctx.createLinearGradient(0, 0, 0, c.height);
    bg.addColorStop(0, '#9aa5a8');
    bg.addColorStop(0.55, '#b6bebc');
    bg.addColorStop(0.65, '#a8b2b0');
    bg.addColorStop(1, '#7a8685');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);

    // Kabut matahari pucat
    ctx.fillStyle = '#c8ccca';
    ctx.beginPath();
    ctx.arc(140, 96, 40, 0, Math.PI * 2);
    ctx.fill();

    // Lapisan pegunungan berkontras sempit
    const layers = [
      { y: 175, amp: 52, freq: 0.011, phase: 0.5, color: '#8f9997' },
      { y: 205, amp: 42, freq: 0.016, phase: 2.1, color: '#788482' },
      { y: 238, amp: 24, freq: 0.022, phase: 4.0, color: '#616d6b' }
    ];
    layers.forEach((l) => {
      ctx.fillStyle = l.color;
      ctx.beginPath();
      ctx.moveTo(0, c.height);
      for (let x = 0; x <= c.width; x += 6) {
        const y = l.y - Math.abs(Math.sin(x * l.freq + l.phase)) * l.amp - Math.sin(x * 0.04) * 8;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(c.width, c.height);
      ctx.closePath();
      ctx.fill();
    });

    // Danau & riak
    const lake = ctx.createLinearGradient(0, 240, 0, c.height);
    lake.addColorStop(0, '#8d9b9a');
    lake.addColorStop(1, '#5d6c6d');
    ctx.fillStyle = lake;
    ctx.fillRect(0, 248, c.width, c.height - 248);

    ctx.strokeStyle = 'rgba(205,212,210,0.45)';
    ctx.lineWidth = 2;
    for (let y = 260; y < 332; y += 10) {
      const len = 70 + (y - 250) * 1.4;
      ctx.beginPath();
      ctx.moveTo(140 - len / 2, y);
      ctx.lineTo(140 + len / 2, y);
      ctx.stroke();
    }

    // Perahu kecil
    ctx.fillStyle = '#4e5958';
    ctx.beginPath();
    ctx.moveTo(310, 272);
    ctx.lineTo(366, 272);
    ctx.lineTo(354, 286);
    ctx.lineTo(320, 286);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(334, 244, 4, 28);
    ctx.beginPath();
    ctx.moveTo(338, 246);
    ctx.lineTo(356, 266);
    ctx.lineTo(338, 266);
    ctx.closePath();
    ctx.fill();

    return ctx.getImageData(0, 0, c.width, c.height);
  }

  function drawGeometricShapes() {
    const c = makeCanvas();
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);

    // Blok warna solid (ideal untuk uji Logika, Thresholding, dan rasio RLE tinggi)
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(36, 36, 150, 150);

    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(285, 118, 76, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0077b6';
    ctx.beginPath();
    ctx.moveTo(185, 298);
    ctx.lineTo(315, 298);
    ctx.lineTo(250, 178);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffd60a';
    ctx.fillRect(342, 198, 102, 102);

    ctx.fillStyle = '#15803d';
    ctx.fillRect(46, 224, 128, 74);

    // Garis bintang silang putih
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(102, 62, 18, 98);
    ctx.fillRect(62, 102, 98, 18);

    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, c.width - 24, c.height - 24);

    return ctx.getImageData(0, 0, c.width, c.height);
  }

  function drawColorGradient() {
    const c = makeCanvas();
    const ctx = c.getContext('2d');

    // Gradien halus untuk memperlihatkan banding pada Quantization & distribusi HSV/YCbCr
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const hue = (x / c.width) * 360;
        const sat = 88;
        const light = 16 + (y / c.height) * 72;
        if (x % 4 === 0 && y % 4 === 0) {
          ctx.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`;
          ctx.fillRect(x, y, 4, 4);
        }
      }
    }

    // Bola shading abu-abu di tengah untuk uji tonal
    const grad = ctx.createRadialGradient(210, 138, 12, 240, 170, 96);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.55, '#8c8c8c');
    grad.addColorStop(1, '#121212');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(240, 170, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Pita grayscale 10 langkah di bawah
    const stripY = 286;
    const stepW = (c.width - 48) / 10;
    for (let i = 0; i < 10; i++) {
      const g = Math.round((i / 9) * 255);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      ctx.fillRect(24 + i * stepW, stripY, stepW, 34);
      ctx.strokeStyle = '#0d0d0d';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(24 + i * stepW, stripY, stepW, 34);
    }

    return ctx.getImageData(0, 0, c.width, c.height);
  }

  function drawDetailTexture() {
    const c = makeCanvas();
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#f5f2eb';
    ctx.fillRect(0, 0, c.width, c.height);

    // Kiri: Papan catur tajam
    const sq = 22;
    for (let y = 20; y < 180; y += sq) {
      for (let x = 20; x < 220; x += sq) {
        ctx.fillStyle = ((x / sq + y / sq) | 0) % 2 === 0 ? '#111111' : '#f5f2eb';
        ctx.fillRect(x, y, sq, sq);
      }
    }
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 200, 160);

    // Kanan: Cincin konsentris halus (baik untuk uji smoothing vs sharpening)
    for (let r = 82; r > 4; r -= 9) {
      ctx.beginPath();
      ctx.arc(356, 102, r, 0, Math.PI * 2);
      ctx.fillStyle = ((r / 9) | 0) % 2 === 0 ? '#e63946' : '#ffffff';
      ctx.fill();
    }

    // Bawah kiri: Teks tipis & garis diagonal
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(20, 204, 200, 114);
    ctx.fillStyle = '#ffd60a';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('SHARP', 48, 250);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('UJI DETAIL & DERAU', 36, 282);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(30 + i * 28, 300);
      ctx.lineTo(60 + i * 28, 310);
      ctx.stroke();
    }

    // Bawah kanan: Area tekstur halus dengan derau terkontrol
    ctx.fillStyle = '#264653';
    ctx.fillRect(244, 204, 216, 114);
    ctx.strokeStyle = '#0d0d0d';
    ctx.lineWidth = 2;
    ctx.strokeRect(244, 204, 216, 114);

    // Tambahkan noise deterministik ringan di seluruh gambar agar efek Smoothing terasa nyata
    const img = ctx.getImageData(0, 0, c.width, c.height);
    const d = img.data;
    let seed = 1337;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }
    for (let i = 0; i < d.length; i += 4) {
      const px = (i / 4) % c.width;
      const py = Math.floor(i / 4 / c.width);
      const inNoisyBox = px >= 244 && px < 460 && py >= 204 && py < 318;
      const amp = inNoisyBox ? 52 : 12;
      const n = (rand() - 0.5) * amp;
      d[i] = clampByte(d[i] + n);
      d[i + 1] = clampByte(d[i + 1] + n);
      d[i + 2] = clampByte(d[i + 2] + n);
    }
    return img;
  }

  function drawRefMask() {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, c.width, c.height);

    // Lingkaran spotlight putih di tengah (bagus untuk AND / OR / XOR)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(c.width / 2, c.height / 2, 118, 0, Math.PI * 2);
    ctx.fill();

    // Pita diagonal tipis
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(0, c.height);
    ctx.lineTo(c.width, 0);
    ctx.stroke();

    return ctx.getImageData(0, 0, c.width, c.height);
  }

  function drawRefStripe() {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, '#101010');
    g.addColorStop(0.5, '#7c7c7c');
    g.addColorStop(1, '#fafafa');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);

    // Grid kontras tinggi untuk aritmetika & histogram matching
    ctx.fillStyle = 'rgba(230,57,70,0.45)';
    for (let x = 0; x < c.width; x += 60) {
      ctx.fillRect(x, 0, 20, c.height);
    }
    ctx.fillStyle = 'rgba(255,214,10,0.35)';
    for (let y = 0; y < c.height; y += 60) {
      ctx.fillRect(0, y, c.width, 18);
    }
    return ctx.getImageData(0, 0, c.width, c.height);
  }

  function drawRefHighContrast() {
    const c = makeCanvas();
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, c.width, 0);
    g.addColorStop(0, '#000000');
    g.addColorStop(0.25, '#2b2d42');
    g.addColorStop(0.5, '#8d99ae');
    g.addColorStop(0.75, '#edf2f4');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);

    // Lingkaran aksen cerah & gelap untuk histogram merata
    ctx.fillStyle = '#080808';
    ctx.fillRect(36, 40, 120, 260);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(324, 40, 120, 260);
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.arc(240, 170, 68, 0, Math.PI * 2);
    ctx.fill();

    return ctx.getImageData(0, 0, c.width, c.height);
  }

  window.KomaSamples = {
    SAMPLE_W,
    SAMPLE_H,
    listA: [
      { id: 'manga', label: 'Kota Manga', draw: drawCityManga },
      { id: 'landscape', label: 'Kabut Senja', draw: drawLowContrastLandscape },
      { id: 'shapes', label: 'Bentuk Solid', draw: drawGeometricShapes },
      { id: 'gradient', label: 'Gradien RGB', draw: drawColorGradient },
      { id: 'texture', label: 'Uji Tekstur', draw: drawDetailTexture }
    ],
    listB: [
      { id: 'mask', label: 'Masker', draw: drawRefMask },
      { id: 'stripe', label: 'Pita Ref', draw: drawRefStripe },
      { id: 'contrast', label: 'KontrasRef', draw: drawRefHighContrast }
    ],
    getSampleA(id) {
      const found = this.listA.find((s) => s.id === id) || this.listA[0];
      return found.draw();
    },
    getSampleB(id) {
      const found = this.listB.find((s) => s.id === id) || this.listB[0];
      return found.draw();
    }
  };
})();
