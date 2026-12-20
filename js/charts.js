/* ============================================================
   KOMA PCD — Visualisasi Grafik & Histogram (Gaya Manga Ink)
   ============================================================ */
(function () {
  function getThemeColors() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      bg: dark ? '#1a1a1f' : '#ffffff',
      grid: dark ? 'rgba(245,242,235,0.12)' : 'rgba(13,13,13,0.11)',
      ink: dark ? '#f5f2eb' : '#0d0d0d',
      muted: dark ? '#b0a99f' : '#57534e',
      marker: '#ffd60a',
      hanko: dark ? '#ff4d5a' : '#e63946',
      cyan: dark ? '#38bdf8' : '#0077b6',
      green: dark ? '#4ade80' : '#15803d',
      grayFill: dark ? 'rgba(245,242,235,0.72)' : 'rgba(13,13,13,0.82)'
    };
  }

  function clearAndFrame(canvas, width, height) {
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    const c = getThemeColors();
    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, width, height);
    return { ctx, c };
  }

  function drawHistogram(canvas, histData, options = {}) {
    const mode = options.mode || 'gray'; // 'gray' | 'rgb' | 'norm'
    const showCdf = Boolean(options.showCdf);
    const compareHist = options.compareHist || null;
    const width = 920;
    const height = 248;
    const { ctx, c } = clearAndFrame(canvas, width, height);

    const pad = { top: 26, right: 26, bottom: 34, left: 56 };
    const pw = width - pad.left - pad.right;
    const ph = height - pad.top - pad.bottom;

    // Grid horizontal
    ctx.strokeStyle = c.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (ph * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + pw, y);
      ctx.stroke();
    }

    // Sumbu utama tinta tebal
    ctx.strokeStyle = c.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + ph);
    ctx.lineTo(pad.left + pw, pad.top + ph);
    ctx.stroke();

    const barW = pw / 256;

    if (mode === 'rgb') {
      let maxVal = 1;
      for (let i = 0; i < 256; i++) {
        maxVal = Math.max(maxVal, histData.r[i], histData.g[i], histData.b[i]);
      }
      const series = [
        { arr: histData.r, color: 'rgba(230, 57, 70, 0.78)', label: 'R' },
        { arr: histData.g, color: 'rgba(21, 128, 61, 0.75)', label: 'G' },
        { arr: histData.b, color: 'rgba(0, 119, 182, 0.78)', label: 'B' }
      ];
      series.forEach((s) => {
        ctx.strokeStyle = s.color;
        ctx.fillStyle = s.color.replace(/0\.\d+/, '0.16');
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pad.left, pad.top + ph);
        for (let i = 0; i < 256; i++) {
          const x = pad.left + i * barW;
          const y = pad.top + ph - (s.arr[i] / maxVal) * ph;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(pad.left + pw, pad.top + ph);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // Legenda
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      series.forEach((s, idx) => {
        const lx = pad.left + pw - 132 + idx * 42;
        ctx.fillStyle = s.color;
        ctx.fillRect(lx, 8, 12, 10);
        ctx.strokeStyle = c.ink;
        ctx.lineWidth = 1;
        ctx.strokeRect(lx, 8, 12, 10);
        ctx.fillStyle = c.ink;
        ctx.fillText(s.label, lx + 16, 17);
      });

      drawAxisLabels(ctx, pad, pw, ph, c, maxVal, false);
    } else {
      const isNorm = mode === 'norm';
      const arr = isNorm ? histData.normGray : histData.gray;
      let maxVal = 0.0001;
      for (let i = 0; i < 256; i++) maxVal = Math.max(maxVal, arr[i]);
      if (compareHist) {
        const cmpArr = isNorm ? compareHist.normGray : compareHist.gray;
        for (let i = 0; i < 256; i++) maxVal = Math.max(maxVal, cmpArr[i]);
      }

      if (compareHist) {
        const cmpArr = isNorm ? compareHist.normGray : compareHist.gray;
        ctx.fillStyle = 'rgba(0, 119, 182, 0.25)';
        ctx.strokeStyle = c.cyan;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(pad.left, pad.top + ph);
        for (let i = 0; i < 256; i++) {
          const x = pad.left + i * barW;
          const y = pad.top + ph - (cmpArr[i] / maxVal) * ph;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(pad.left + pw, pad.top + ph);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.fillStyle = isNorm ? c.hanko : c.grayFill;
      for (let i = 0; i < 256; i++) {
        const h = (arr[i] / maxVal) * ph;
        ctx.fillRect(pad.left + i * barW, pad.top + ph - h, Math.max(1.2, barW - 0.3), h);
      }

      if (showCdf && histData.cdfGray) {
        ctx.strokeStyle = c.marker;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i < 256; i++) {
          const x = pad.left + i * barW;
          const y = pad.top + ph - histData.cdfGray[i] * ph;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.fillStyle = c.ink;
        ctx.fillRect(pad.left + pw - 92, 7, 14, 10);
        ctx.fillStyle = c.marker;
        ctx.fillRect(pad.left + pw - 90, 9, 10, 6);
        ctx.fillStyle = c.ink;
        ctx.fillText('CDF', pad.left + pw - 73, 16);
      }

      if (compareHist) {
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.fillStyle = c.cyan;
        ctx.fillRect(pad.left, 8, 12, 10);
        ctx.fillStyle = c.ink;
        ctx.fillText('Asli', pad.left + 16, 17);
        ctx.fillStyle = isNorm ? c.hanko : c.ink;
        ctx.fillRect(pad.left + 64, 8, 12, 10);
        ctx.fillStyle = c.ink;
        ctx.fillText('Hasil', pad.left + 80, 17);
      }

      drawAxisLabels(ctx, pad, pw, ph, c, maxVal, isNorm);
    }
  }

  function drawAxisLabels(ctx, pad, pw, ph, c, maxVal, isNorm) {
    ctx.fillStyle = c.muted;
    ctx.font = '600 10px JetBrains Mono, monospace';
    ctx.textAlign = 'right';
    for (let i = 0; i <= 4; i++) {
      const val = maxVal * (1 - i / 4);
      const y = pad.top + (ph * i) / 4 + 3;
      const txt = isNorm ? val.toFixed(3) : Math.round(val).toString();
      ctx.fillText(txt, pad.left - 8, y);
    }

    ctx.textAlign = 'center';
    [0, 64, 128, 192, 255].forEach((tick) => {
      const x = pad.left + (tick / 255) * pw;
      ctx.fillText(String(tick), x, pad.top + ph + 16);
    });

    ctx.fillStyle = c.ink;
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.fillText('INTENSITAS PIKSEL (0 – 255)', pad.left + pw / 2, pad.top + ph + 30);
    ctx.textAlign = 'left';
  }

  function drawComparisonBars(canvas, title, items) {
    const width = 920;
    const height = 220;
    const { ctx, c } = clearAndFrame(canvas, width, height);

    ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.fillStyle = c.ink;
    ctx.fillText(title, 20, 24);

    const maxVal = Math.max(1, ...items.map((it) => it.value));
    const startY = 46;
    const rowH = Math.min(46, Math.floor((height - 64) / Math.max(1, items.length)));
    const labelW = 200;
    const barMaxW = width - labelW - 140;

    items.forEach((it, idx) => {
      const y = startY + idx * rowH;
      const bw = Math.max(4, (it.value / maxVal) * barMaxW);

      ctx.fillStyle = c.ink;
      ctx.font = '700 12px Space Grotesk, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(it.label, 20, y + 19);

      // Background track
      ctx.fillStyle = c.grid;
      ctx.fillRect(labelW, y + 4, barMaxW, 22);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(labelW, y + 4, barMaxW, 22);

      // Solid manga bar
      ctx.fillStyle = it.color || c.marker;
      ctx.fillRect(labelW, y + 4, bw, 22);
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(labelW, y + 4, bw, 22);

      // Value label
      ctx.fillStyle = c.ink;
      ctx.font = '700 11.5px JetBrains Mono, monospace';
      ctx.fillText(it.display, labelW + barMaxW + 12, y + 19);
    });
  }

  window.KomaCharts = {
    drawHistogram,
    drawComparisonBars
  };
})();
