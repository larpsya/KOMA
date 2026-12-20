/* ============================================================
   KOMA PCD — Pengontrol Utama Aplikasi & State Reaktif
   ============================================================ */
(function () {
  const A = window.KomaAlgo;
  const S = window.KomaSamples;
  const C = window.KomaCharts;
  const T = window.KomaTheory;

  const DEFAULT_PARAMS = {
    // 01 Konversi Warna
    grayMethod: 'luminosity',
    binThreshold: 128,
    binAuto: false,
    binInvert: false,
    hsvChannel: 'all',
    ycbcrChannel: 'all',
    // 02 Operasi Piksel
    arithOp: 'add',
    arithOperand: 'imageB',
    arithScalar: 45,
    arithWeight: 0.5,
    logicOp: 'and',
    logicMode: 'binary',
    logicThreshold: 128,
    brightness: 25,
    contrast: 1.25,
    negative: false,
    threshMode: 'global',
    threshValue: 128,
    threshOtsu: false,
    adaptBlock: 15,
    adaptC: 8,
    // 03 Histogram
    histView: 'rgb',
    histCdf: true,
    stretchClip: 1.0,
    matchTarget: 'imageB',
    matchColorMode: 'luminance',
    // 04 Geometri
    tx: 40,
    ty: 25,
    rotAngle: 20,
    rotInterp: 'bilinear',
    scaleX: 1.25,
    scaleY: 1.25,
    scaleLock: true,
    scaleInterp: 'bilinear',
    flipMode: 'horizontal',
    // 05 Perbaikan Citra
    sharpVariant: 'lap4',
    sharpStrength: 1.0,
    smoothType: 'gaussian',
    smoothSize: 5,
    // 06 Pemampatan Citra
    quantLevels: 8,
    quantMode: 'rgb',
    rleMode: 'gray',
    rleBinary: false,
    rleThreshold: 128,
    compChartMetric: 'bytes'
  };

  const MODULE_META = {
    'color:grayscale': { chapter: 'BAB 01', group: 'color', title: 'RGB ke Grayscale', lead: 'Konversi citra berwarna 3 kanal menjadi intensitas keabuan tunggal.' },
    'color:binary': { chapter: 'BAB 01', group: 'color', title: 'RGB ke Biner (Thresholding)', lead: 'Segmentasi citra menjadi nilai hitam (0) dan putih (255).' },
    'color:hsv': { chapter: 'BAB 01', group: 'color', title: 'RGB ke HSV', lead: 'Pemisahan warna (Hue), kepekatan (Saturation), dan kecerahan (Value).' },
    'color:ycbcr': { chapter: 'BAB 01', group: 'color', title: 'RGB ke YCbCr', lead: 'Pemisahan luminansi (Y) dan krominansi (Cb, Cr).' },
    'pixel:arithmetic': { chapter: 'BAB 02', group: 'pixel', title: 'Operasi Aritmetika', lead: 'Penjumlahan, pengurangan, perkalian, dan pembagian antar piksel.', needsRef: true },
    'pixel:logic': { chapter: 'BAB 02', group: 'pixel', title: 'Operasi Logika', lead: 'Masking boolean AND, OR, NOT, dan XOR pada citra.', needsRef: true },
    'pixel:intensity': { chapter: 'BAB 02', group: 'pixel', title: 'Operasi Intensitas', lead: 'Penyesuaian Brightness, Contrast, dan Image Negative.' },
    'pixel:threshold': { chapter: 'BAB 02', group: 'pixel', title: 'Operasi Ambang', lead: 'Global Thresholding (manual/Otsu) dan Adaptive Thresholding lokal.' },
    'hist:analysis': { chapter: 'BAB 03', group: 'hist', title: 'Analisis Histogram', lead: 'Distribusi intensitas Grayscale, RGB, Normalisasi, dan kurva CDF.' },
    'hist:stretch': { chapter: 'BAB 03', group: 'hist', title: 'Histogram Stretching', lead: 'Peregangan rentang dinamis citra kontras rendah menuju [0, 255].' },
    'hist:match': { chapter: 'BAB 03', group: 'hist', title: 'Histogram Matching', lead: 'Spesifikasi distribusi intensitas mengikuti citra referensi atau kurva target.', needsRef: true },
    'geom:translate': { chapter: 'BAB 04', group: 'geom', title: 'Translasi Citra', lead: 'Pergeseran posisi piksel pada sumbu X dan Y.' },
    'geom:rotate': { chapter: 'BAB 04', group: 'geom', title: 'Rotasi Citra', lead: 'Pemutaran sudut citra dengan pemetaan balik (inverse mapping).' },
    'geom:scale': { chapter: 'BAB 04', group: 'geom', title: 'Scaling Citra', lead: 'Perubahan dimensi resolusi horizontal dan vertikal.' },
    'geom:flip': { chapter: 'BAB 04', group: 'geom', title: 'Flipping Citra', lead: 'Pencerminan horizontal, vertikal, atau kedua sumbu.' },
    'enhance:sharpen': { chapter: 'BAB 05', group: 'enhance', title: 'Sharpening (Penajaman)', lead: 'Perbaikan kualitas visual dengan mempertegas detail tepi frekuensi tinggi.' },
    'enhance:smooth': { chapter: 'BAB 05', group: 'enhance', title: 'Smoothing (Penghalusan)', lead: 'Perbaikan kualitas visual dengan meredam noise frekuensi tinggi.' },
    'enhance:compare': { chapter: 'BAB 05', group: 'enhance', title: 'Perbandingan Visual', lead: 'Evaluasi langsung Sharpening vs Smoothing berdampingan.', isTriple: true },
    'compress:quantization': { chapter: 'BAB 06', group: 'compress', title: 'Quantization (Lossy)', lead: 'Reduksi jumlah level intensitas untuk menekan kebutuhan bit per piksel.' },
    'compress:rle': { chapter: 'BAB 06', group: 'compress', title: 'Run-Length Encoding (RLE)', lead: 'Pengkodean urutan piksel identik secara lossless sempurna.' },
    'compress:compare': { chapter: 'BAB 06', group: 'compress', title: 'Perbandingan Kompresi', lead: 'Evaluasi langsung Quantization (Lossy) vs RLE (Lossless).', isTriple: true }
  };

  const state = {
    module: 'color:grayscale',
    viewMode: 'side', // side | split | single
    sampleAId: 'manga',
    sampleBId: 'mask',
    imageA: null,
    imageB: null,
    imageAName: 'Kota Manga',
    imageBName: 'Masker',
    lastOutput: null,
    lastOutput2: null,
    lastBaseA: null,
    params: { ...DEFAULT_PARAMS }
  };

  const el = {};

  function cacheElements() {
    [
      'btnThemeToggle', 'themeIcon', 'themeLabel',
      'sampleButtons', 'refSampleButtons', 'inputImageA', 'inputImageB',
      'btnSwapAB', 'btnChainResult', 'btnDownload', 'btnResetParams',
      'activeChapterTag', 'activeModuleTitle', 'activeModuleLead', 'controlsContainer',
      'renderTimeBadge', 'metaDimA', 'metaDimB', 'metaDimOut', 'metaMode',
      'refPreviewCard', 'refNameLabel', 'canvasRefMini',
      'canvasGrid', 'panelInput', 'panelOutput', 'panelOutput2',
      'captionInput', 'captionOutput', 'captionOutput2', 'badgeOutput', 'badgeOutput2',
      'canvasInput', 'canvasOutput', 'canvasOutput2',
      'splitStage', 'splitOverlay', 'splitHandle', 'splitRange', 'splitPercent', 'splitCaption', 'splitRightTag',
      'canvasSplitBefore', 'canvasSplitAfter',
      'inspectorCoords', 'inspectorValues',
      'metricsStrip', 'vizPanel', 'vizBadge', 'vizTitle', 'vizToolbar', 'vizExtra', 'canvasChart',
      'theoryHeading', 'theorySummary', 'theoryFormula', 'theorySteps', 'theoryAnalysis', 'theoryTableWrap',
      'toast'
    ].forEach((id) => { el[id] = document.getElementById(id); });
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2200);
  }

  function putImage(canvas, imgData) {
    if (!canvas || !imgData) return;
    if (canvas.width !== imgData.width || canvas.height !== imgData.height) {
      canvas.width = imgData.width;
      canvas.height = imgData.height;
    }
    canvas.getContext('2d').putImageData(imgData, 0, 0);
  }

  /* ----------------------------------------------------------
     INIT TEMA, SAMPEL, DAN EVENT GLOBAL
     ---------------------------------------------------------- */
  function initTheme() {
    const saved = localStorage.getItem('koma_pcd_theme') || 'light';
    applyTheme(saved);
    el.btnThemeToggle.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('koma_pcd_theme', next);
      render();
    });
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      el.themeIcon.textContent = '◑';
      el.themeLabel.textContent = 'Kertas Manga';
    } else {
      document.documentElement.removeAttribute('data-theme');
      el.themeIcon.textContent = '◐';
      el.themeLabel.textContent = 'Tinta Gelap';
    }
  }

  function initSamples() {
    el.sampleButtons.innerHTML = '';
    S.listA.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sample-btn' + (s.id === state.sampleAId ? ' active' : '');
      btn.textContent = s.label;
      btn.dataset.sampleId = s.id;
      btn.addEventListener('click', () => {
        state.sampleAId = s.id;
        state.imageA = S.getSampleA(s.id);
        state.imageAName = s.label;
        updateSampleButtons();
        render();
        showToast(`Sampel dimuat: ${s.label}`);
      });
      el.sampleButtons.appendChild(btn);
    });

    el.refSampleButtons.innerHTML = '';
    S.listB.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sample-btn' + (s.id === state.sampleBId ? ' active' : '');
      btn.textContent = s.label;
      btn.dataset.refId = s.id;
      btn.addEventListener('click', () => {
        state.sampleBId = s.id;
        state.imageB = S.getSampleB(s.id);
        state.imageBName = s.label;
        updateSampleButtons();
        putImage(el.canvasRefMini, state.imageB);
        el.refNameLabel.textContent = state.imageBName;
        render();
      });
      el.refSampleButtons.appendChild(btn);
    });

    state.imageA = S.getSampleA(state.sampleAId);
    state.imageB = S.getSampleB(state.sampleBId);
    putImage(el.canvasRefMini, state.imageB);
    el.refNameLabel.textContent = state.imageBName;
  }

  function updateSampleButtons() {
    el.sampleButtons.querySelectorAll('.sample-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.sampleId === state.sampleAId);
    });
    el.refSampleButtons.querySelectorAll('.sample-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.refId === state.sampleBId);
    });
  }

  function loadUploadedFile(file, target) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 640;
        let w = img.width;
        let h = img.height;
        if (Math.max(w, h) > maxSide) {
          const r = maxSide / Math.max(w, h);
          w = Math.round(w * r);
          h = Math.round(h * r);
        }
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        const data = c.getContext('2d').getImageData(0, 0, w, h);
        if (target === 'A') {
          state.imageA = data;
          state.imageAName = file.name.slice(0, 22);
          state.sampleAId = '';
          updateSampleButtons();
          showToast(`Citra A diunggah (${w}×${h})`);
        } else {
          state.imageB = data;
          state.imageBName = file.name.slice(0, 22);
          state.sampleBId = '';
          updateSampleButtons();
          putImage(el.canvasRefMini, state.imageB);
          el.refNameLabel.textContent = state.imageBName;
          showToast(`Citra B / Ref diunggah (${w}×${h})`);
        }
        render();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function initMenuBar() {
    const groups = Array.from(document.querySelectorAll('.chapter-group'));
    groups.forEach((group) => {
      const trigger = group.querySelector('.chapter-trigger');
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasOpen = group.classList.contains('open');
        groups.forEach((g) => {
          g.classList.remove('open');
          g.querySelector('.chapter-trigger').setAttribute('aria-expanded', 'false');
        });
        if (!wasOpen) {
          group.classList.add('open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });

      group.querySelectorAll('.chapter-item').forEach((item) => {
        item.addEventListener('click', () => {
          selectModule(item.dataset.module);
          groups.forEach((g) => {
            g.classList.remove('open');
            g.querySelector('.chapter-trigger').setAttribute('aria-expanded', 'false');
          });
        });
      });
    });

    document.addEventListener('click', () => {
      groups.forEach((g) => {
        g.classList.remove('open');
        g.querySelector('.chapter-trigger').setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        groups.forEach((g) => {
          g.classList.remove('open');
          g.querySelector('.chapter-trigger').setAttribute('aria-expanded', 'false');
        });
      }
    });
  }

  function selectModule(moduleKey) {
    state.module = moduleKey;
    const meta = MODULE_META[moduleKey];
    document.querySelectorAll('.chapter-trigger').forEach((tr) => {
      tr.classList.toggle('active', tr.closest('.chapter-group').dataset.group === meta.group);
    });
    document.querySelectorAll('.chapter-item').forEach((it) => {
      it.classList.toggle('active', it.dataset.module === moduleKey);
    });

    el.activeChapterTag.textContent = meta.chapter;
    el.activeModuleTitle.textContent = meta.title;
    el.activeModuleLead.textContent = meta.lead;
    el.refPreviewCard.classList.toggle('hidden', !meta.needsRef);

    // Jika masuk mode 3-panel, otomatis tampilkan grid perbandingan
    if (meta.isTriple && state.viewMode === 'split') {
      setViewMode('side', true);
    }

    buildControls();
    render();
  }

  function initViewControls() {
    document.querySelectorAll('.view-tab').forEach((tab) => {
      tab.addEventListener('click', () => setViewMode(tab.dataset.view));
    });

    el.splitRange.addEventListener('input', () => {
      const pct = el.splitRange.value;
      el.splitOverlay.style.clipPath = `inset(0 0 0 ${pct}%)`;
      el.splitHandle.style.left = `${pct}%`;
      el.splitPercent.textContent = `${pct}%`;
    });

    // Bind uploads & utilities
    el.inputImageA.addEventListener('change', (e) => loadUploadedFile(e.target.files[0], 'A'));
    el.inputImageB.addEventListener('change', (e) => loadUploadedFile(e.target.files[0], 'B'));

    el.btnSwapAB.addEventListener('click', () => {
      const tmp = state.imageA;
      const tmpName = state.imageAName;
      state.imageA = state.imageB;
      state.imageAName = state.imageBName;
      state.imageB = tmp;
      state.imageBName = tmpName;
      state.sampleAId = '';
      state.sampleBId = '';
      updateSampleButtons();
      putImage(el.canvasRefMini, state.imageB);
      el.refNameLabel.textContent = state.imageBName;
      render();
      showToast('Citra A dan Citra B ditukar');
    });

    el.btnChainResult.addEventListener('click', () => {
      if (!state.lastOutput) return;
      state.imageA = A.cloneImageData(state.lastOutput);
      state.imageAName = `Hasil (${MODULE_META[state.module].title})`;
      state.sampleAId = '';
      updateSampleButtons();
      render();
      showToast('Hasil saat ini dijadikan Citra A');
    });

    el.btnDownload.addEventListener('click', () => {
      const link = document.createElement('a');
      const slug = state.module.replace(':', '_');
      link.download = `KOMA_PCD_${slug}.png`;
      link.href = el.canvasOutput.toDataURL('image/png');
      link.click();
      showToast('Citra hasil diunduh sebagai PNG');
    });

    el.btnResetParams.addEventListener('click', () => {
      state.params = { ...DEFAULT_PARAMS };
      buildControls();
      render();
      showToast('Parameter dikembalikan ke awal');
    });

    // Pixel inspector hover
    [el.canvasInput, el.canvasOutput, el.canvasOutput2].forEach((cvs) => {
      cvs.addEventListener('mousemove', (e) => inspectPixel(cvs, e));
      cvs.addEventListener('mouseleave', () => {
        el.inspectorCoords.textContent = 'Arahkan kursor ke kanvas';
        el.inspectorValues.textContent = '';
      });
    });
  }

  function setViewMode(mode, silent = false) {
    state.viewMode = mode;
    document.querySelectorAll('.view-tab').forEach((t) => {
      const active = t.dataset.view === mode;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    updateStageLayout();
    if (!silent) render();
  }

  function updateStageLayout() {
    const meta = MODULE_META[state.module];
    const isTriple = Boolean(meta.isTriple);

    if (state.viewMode === 'split') {
      el.canvasGrid.classList.add('hidden');
      el.splitStage.classList.remove('hidden');
      el.splitRightTag.textContent = isTriple ? 'METODE 1' : 'SESUDAH';
    } else {
      el.splitStage.classList.add('hidden');
      el.canvasGrid.classList.remove('hidden');
      el.canvasGrid.classList.remove('view-side', 'view-compare', 'view-single');
      if (state.viewMode === 'single') {
        el.canvasGrid.classList.add('view-single');
        el.panelOutput2.classList.add('hidden');
      } else if (isTriple) {
        el.canvasGrid.classList.add('view-compare');
        el.panelOutput2.classList.remove('hidden');
      } else {
        el.canvasGrid.classList.add('view-side');
        el.panelOutput2.classList.add('hidden');
      }
    }
  }

  function inspectPixel(cvs, evt) {
    if (!cvs.width || !cvs.height) return;
    const rect = cvs.getBoundingClientRect();
    const x = Math.min(cvs.width - 1, Math.max(0, Math.floor(((evt.clientX - rect.left) / rect.width) * cvs.width)));
    const y = Math.min(cvs.height - 1, Math.max(0, Math.floor(((evt.clientY - rect.top) / rect.height) * cvs.height)));
    const p = cvs.getContext('2d').getImageData(x, y, 1, 1).data;
    const gray = Math.round(0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]);
    const hsv = A.rgbToHsvPixel(p[0], p[1], p[2]);
    const ycc = A.rgbToYcbcrPixel(p[0], p[1], p[2]);
    el.inspectorCoords.textContent = `(${x}, ${y})`;
    el.inspectorValues.textContent = `RGB(${p[0]},${p[1]},${p[2]}) · G:${gray} · H:${Math.round(hsv.h)}° · Y:${Math.round(ycc.y)}`;
  }

  /* ----------------------------------------------------------
     BUILDER KONTROL DINAMIS
     ---------------------------------------------------------- */
  function ctrlRange(key, label, min, max, step, fmt = (v) => v, onChangeExtra) {
    const p = state.params;
    const wrap = document.createElement('div');
    wrap.className = 'ctrl-group';
    wrap.innerHTML = `
      <div class="ctrl-row">
        <label class="ctrl-label" for="ctrl_${key}">${label}</label>
        <span class="ctrl-value" id="val_${key}">${fmt(p[key])}</span>
      </div>
      <input class="ctrl-range" id="ctrl_${key}" type="range" min="${min}" max="${max}" step="${step}" value="${p[key]}">
    `;
    const input = wrap.querySelector('input');
    const valEl = wrap.querySelector('.ctrl-value');
    input.addEventListener('input', () => {
      const v = Number(input.value);
      p[key] = v;
      valEl.textContent = fmt(v);
      if (onChangeExtra) onChangeExtra(v);
      render();
    });
    return wrap;
  }

  function ctrlSeg(key, label, options, rebuild = false) {
    const wrap = document.createElement('div');
    wrap.className = 'ctrl-group';
    const lbl = document.createElement('span');
    lbl.className = 'ctrl-label';
    lbl.textContent = label;
    wrap.appendChild(lbl);

    const group = document.createElement('div');
    group.className = 'seg-group';
    options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn' + (String(state.params[key]) === String(opt.value) ? ' active' : '');
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        state.params[key] = opt.value;
        if (rebuild) buildControls();
        else {
          group.querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
        }
        render();
      });
      group.appendChild(btn);
    });
    wrap.appendChild(group);
    return wrap;
  }

  function ctrlSelect(key, label, options, rebuild = false) {
    const wrap = document.createElement('div');
    wrap.className = 'ctrl-group';
    const lbl = document.createElement('label');
    lbl.className = 'ctrl-label';
    lbl.htmlFor = `ctrl_${key}`;
    lbl.textContent = label;
    wrap.appendChild(lbl);

    const sel = document.createElement('select');
    sel.id = `ctrl_${key}`;
    sel.className = 'ctrl-select';
    options.forEach((opt) => {
      const o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      if (String(state.params[key]) === String(opt.value)) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => {
      const raw = sel.value;
      state.params[key] = isNaN(Number(raw)) || raw === '' ? raw : Number(raw);
      if (rebuild) buildControls();
      render();
    });
    wrap.appendChild(sel);
    return wrap;
  }

  function ctrlCheck(key, label, rebuild = false) {
    const wrap = document.createElement('label');
    wrap.className = 'ctrl-check';
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = Boolean(state.params[key]);
    cb.addEventListener('change', () => {
      state.params[key] = cb.checked;
      if (rebuild) buildControls();
      render();
    });
    const span = document.createElement('span');
    span.textContent = label;
    wrap.appendChild(cb);
    wrap.appendChild(span);
    return wrap;
  }

  function ctrlHint(text) {
    const p = document.createElement('p');
    p.className = 'ctrl-hint';
    p.textContent = text;
    return p;
  }

  function buildControls() {
    const c = el.controlsContainer;
    c.innerHTML = '';
    const m = state.module;
    const p = state.params;

    if (m === 'color:grayscale') {
      c.appendChild(ctrlSeg('grayMethod', 'Metode Pembobotan', [
        { value: 'luminosity', label: 'Luminosity' },
        { value: 'average', label: 'Average' },
        { value: 'lightness', label: 'Lightness' }
      ]));
      c.appendChild(ctrlHint('Luminosity (0.299R + 0.587G + 0.114B) paling sesuai kepekaan mata manusia.'));
    } else if (m === 'color:binary') {
      c.appendChild(ctrlCheck('binAuto', 'Gunakan Ambang Otomatis (Otsu)', true));
      if (!p.binAuto) {
        c.appendChild(ctrlRange('binThreshold', 'Nilai Ambang (T)', 0, 255, 1));
      }
      c.appendChild(ctrlCheck('binInvert', 'Inversi Hasil Biner'));
    } else if (m === 'color:hsv') {
      c.appendChild(ctrlSeg('hsvChannel', 'Kanal Tampilan', [
        { value: 'all', label: 'HSV' },
        { value: 'h', label: 'H' },
        { value: 's', label: 'S' },
        { value: 'v', label: 'V' }
      ]));
      c.appendChild(ctrlHint('H = sudut warna (Hue), S = kemurnian warna, V = tingkat kecerahan.'));
    } else if (m === 'color:ycbcr') {
      c.appendChild(ctrlSeg('ycbcrChannel', 'Kanal Tampilan', [
        { value: 'all', label: 'YCbCr' },
        { value: 'y', label: 'Y' },
        { value: 'cb', label: 'Cb' },
        { value: 'cr', label: 'Cr' }
      ]));
      c.appendChild(ctrlHint('Y menyimpan informasi cahaya/detail; Cb & Cr menyimpan selisih warna biru & merah.'));
    } else if (m === 'pixel:arithmetic') {
      c.appendChild(ctrlSeg('arithOp', 'Operasi', [
        { value: 'add', label: '+' },
        { value: 'sub', label: '−' },
        { value: 'mul', label: '×' },
        { value: 'div', label: '÷' }
      ]));
      c.appendChild(ctrlSeg('arithOperand', 'Operan Kedua', [
        { value: 'imageB', label: 'Citra B' },
        { value: 'scalar', label: 'Skalar' }
      ], true));
      if (p.arithOperand === 'scalar') {
        if (p.arithOp === 'add' || p.arithOp === 'sub') {
          c.appendChild(ctrlRange('arithScalar', 'Nilai Konstanta', 0, 200, 1));
        } else {
          c.appendChild(ctrlRange('arithScalar', 'Faktor Skalar', 0.2, 3.0, 0.05, (v) => v.toFixed(2) + '×'));
        }
      } else if (p.arithOp === 'add') {
        c.appendChild(ctrlRange('arithWeight', 'Bobot Citra B (α)', 0, 1, 0.05, (v) => Math.round(v * 100) + '%'));
      }
    } else if (m === 'pixel:logic') {
      c.appendChild(ctrlSeg('logicOp', 'Gerbang Logika', [
        { value: 'and', label: 'AND' },
        { value: 'or', label: 'OR' },
        { value: 'not', label: 'NOT' },
        { value: 'xor', label: 'XOR' }
      ]));
      c.appendChild(ctrlSeg('logicMode', 'Mode Operasi', [
        { value: 'binary', label: 'Biner (0/1)' },
        { value: 'bitwise', label: 'Bitwise 8-bit' }
      ], true));
      if (p.logicMode === 'binary') {
        c.appendChild(ctrlRange('logicThreshold', 'Ambang Binerisasi', 0, 255, 1));
      }
      c.appendChild(ctrlHint('NOT hanya membalik Citra A. Coba sampel "Bentuk Solid" + Ref "Masker".'));
    } else if (m === 'pixel:intensity') {
      c.appendChild(ctrlRange('brightness', 'Brightness (b)', -150, 150, 1, (v) => (v > 0 ? '+' + v : v)));
      c.appendChild(ctrlRange('contrast', 'Contrast (c)', 0.2, 3.0, 0.05, (v) => v.toFixed(2) + '×'));
      c.appendChild(ctrlCheck('negative', 'Aktifkan Image Negative (255 − f)'));
    } else if (m === 'pixel:threshold') {
      c.appendChild(ctrlSeg('threshMode', 'Metode Ambang', [
        { value: 'global', label: 'Global' },
        { value: 'adaptive', label: 'Adaptive' }
      ], true));
      if (p.threshMode === 'global') {
        c.appendChild(ctrlCheck('threshOtsu', 'Otsu Otomatis', true));
        if (!p.threshOtsu) c.appendChild(ctrlRange('threshValue', 'Ambang T', 0, 255, 1));
      } else {
        c.appendChild(ctrlRange('adaptBlock', 'Ukuran Blok Lokal', 3, 51, 2, (v) => `${v}×${v}`));
        c.appendChild(ctrlRange('adaptC', 'Konstanta Pengurang (C)', -20, 40, 1));
      }
    } else if (m === 'hist:analysis') {
      c.appendChild(ctrlSeg('histView', 'Mode Histogram', [
        { value: 'gray', label: 'Gray' },
        { value: 'rgb', label: 'RGB' },
        { value: 'norm', label: 'Normalisasi' }
      ]));
      c.appendChild(ctrlCheck('histCdf', 'Tampilkan Kurva Kumulatif (CDF)'));
      c.appendChild(ctrlHint('Gunakan sampel "Kabut Senja" untuk melihat histogram yang mengumpul sempit.'));
    } else if (m === 'hist:stretch') {
      c.appendChild(ctrlRange('stretchClip', 'Persentil Clipping', 0, 5, 0.5, (v) => v.toFixed(1) + '%'));
      c.appendChild(ctrlHint('Clipping tipis membantu membuang piksel outlier ekstrem agar kontras maksimal.'));
    } else if (m === 'hist:match') {
      c.appendChild(ctrlSelect('matchTarget', 'Target Distribusi', [
        { value: 'imageB', label: 'Citra B / Referensi' },
        { value: 'equalized', label: 'Distribusi Merata (Equalized)' },
        { value: 'highkey', label: 'High-Key (Lebih Terang)' },
        { value: 'lowkey', label: 'Low-Key (Lebih Gelap)' },
        { value: 'highcontrast', label: 'High-Contrast (Bimodal)' }
      ]));
      c.appendChild(ctrlSeg('matchColorMode', 'Pemetaan Warna', [
        { value: 'luminance', label: 'Luminansi' },
        { value: 'rgb', label: 'Per Kanal RGB' }
      ]));
    } else if (m === 'geom:translate') {
      c.appendChild(ctrlRange('tx', 'Geser Horizontal (tx)', -200, 200, 1, (v) => `${v} px`));
      c.appendChild(ctrlRange('ty', 'Geser Vertikal (ty)', -160, 160, 1, (v) => `${v} px`));
    } else if (m === 'geom:rotate') {
      c.appendChild(ctrlRange('rotAngle', 'Sudut Rotasi (θ)', -180, 180, 1, (v) => `${v}°`));
      c.appendChild(ctrlSeg('rotInterp', 'Interpolasi', [
        { value: 'nearest', label: 'Nearest' },
        { value: 'bilinear', label: 'Bilinear' }
      ]));
    } else if (m === 'geom:scale') {
      c.appendChild(ctrlCheck('scaleLock', 'Kunci Rasio Aspek', true));
      c.appendChild(ctrlRange('scaleX', 'Skala Horizontal (Sx)', 0.25, 2.0, 0.05, (v) => v.toFixed(2) + '×', (v) => {
        if (p.scaleLock) {
          p.scaleY = v;
        }
      }));
      if (!p.scaleLock) {
        c.appendChild(ctrlRange('scaleY', 'Skala Vertikal (Sy)', 0.25, 2.0, 0.05, (v) => v.toFixed(2) + '×'));
      }
      c.appendChild(ctrlSeg('scaleInterp', 'Interpolasi', [
        { value: 'nearest', label: 'Nearest' },
        { value: 'bilinear', label: 'Bilinear' }
      ]));
    } else if (m === 'geom:flip') {
      c.appendChild(ctrlSeg('flipMode', 'Arah Pencerminan', [
        { value: 'horizontal', label: 'Horiz' },
        { value: 'vertical', label: 'Vertikal' },
        { value: 'both', label: 'Keduanya' }
      ]));
    } else if (m === 'enhance:sharpen') {
      c.appendChild(ctrlSeg('sharpVariant', 'Varian Kernel', [
        { value: 'lap4', label: '4-Tetangga' },
        { value: 'lap8', label: '8-Tetangga' }
      ]));
      c.appendChild(ctrlRange('sharpStrength', 'Kekuatan Tajam (α)', 0.2, 2.5, 0.1, (v) => v.toFixed(1)));
      c.appendChild(ctrlHint('Lihat matriks kernel 3×3 di panel visualisasi bawah.'));
    } else if (m === 'enhance:smooth') {
      c.appendChild(ctrlSeg('smoothType', 'Jenis Filter', [
        { value: 'gaussian', label: 'Gaussian' },
        { value: 'mean', label: 'Mean (Box)' }
      ]));
      c.appendChild(ctrlSeg('smoothSize', 'Ukuran Kernel', [
        { value: 3, label: '3×3' },
        { value: 5, label: '5×5' },
        { value: 7, label: '7×7' }
      ]));
      c.appendChild(ctrlHint('Coba pada sampel "Uji Tekstur" untuk melihat peredaman noise.'));
    } else if (m === 'enhance:compare') {
      const box1 = document.createElement('div');
      box1.className = 'ctrl-subbox';
      box1.innerHTML = '<div class="ctrl-subbox-title">Panel B · Sharpening</div>';
      box1.appendChild(ctrlSeg('sharpVariant', 'Varian', [
        { value: 'lap4', label: '4-Tetangga' },
        { value: 'lap8', label: '8-Tetangga' }
      ]));
      box1.appendChild(ctrlRange('sharpStrength', 'Kekuatan (α)', 0.2, 2.5, 0.1, (v) => v.toFixed(1)));
      c.appendChild(box1);

      const box2 = document.createElement('div');
      box2.className = 'ctrl-subbox';
      box2.innerHTML = '<div class="ctrl-subbox-title">Panel C · Smoothing</div>';
      box2.appendChild(ctrlSeg('smoothType', 'Jenis', [
        { value: 'gaussian', label: 'Gaussian' },
        { value: 'mean', label: 'Mean' }
      ]));
      box2.appendChild(ctrlSeg('smoothSize', 'Ukuran', [
        { value: 3, label: '3×3' },
        { value: 5, label: '5×5' },
        { value: 7, label: '7×7' }
      ]));
      c.appendChild(box2);
    } else if (m === 'compress:quantization') {
      c.appendChild(ctrlSelect('quantLevels', 'Jumlah Level (L)', [
        { value: 2, label: '2 Level (1 bit/kanal)' },
        { value: 4, label: '4 Level (2 bit/kanal)' },
        { value: 8, label: '8 Level (3 bit/kanal)' },
        { value: 16, label: '16 Level (4 bit/kanal)' },
        { value: 32, label: '32 Level (5 bit/kanal)' },
        { value: 64, label: '64 Level (6 bit/kanal)' }
      ]));
      c.appendChild(ctrlSeg('quantMode', 'Ruang Kuantisasi', [
        { value: 'rgb', label: 'RGB' },
        { value: 'gray', label: 'Grayscale' }
      ]));
      c.appendChild(ctrlHint('Gunakan sampel "Gradien RGB" untuk melihat efek banding kuantisasi secara jelas.'));
    } else if (m === 'compress:rle') {
      c.appendChild(ctrlSeg('rleMode', 'Kanal Encoding', [
        { value: 'gray', label: 'Grayscale' },
        { value: 'rgb', label: 'RGB' }
      ]));
      c.appendChild(ctrlCheck('rleBinary', 'Binerisasi Sebelum RLE (efektivitas tinggi)', true));
      if (p.rleBinary) {
        c.appendChild(ctrlRange('rleThreshold', 'Ambang Biner (T)', 0, 255, 1));
      }
      c.appendChild(ctrlHint('Bandingkan sampel "Bentuk Solid" (hemat besar) vs "Uji Tekstur" (ekspansi data)!'));
    } else if (m === 'compress:compare') {
      const box1 = document.createElement('div');
      box1.className = 'ctrl-subbox';
      box1.innerHTML = '<div class="ctrl-subbox-title">Panel B · Quantization (Lossy)</div>';
      box1.appendChild(ctrlSelect('quantLevels', 'Level (L)', [
        { value: 2, label: '2 Level (1-bit)' },
        { value: 4, label: '4 Level (2-bit)' },
        { value: 8, label: '8 Level (3-bit)' },
        { value: 16, label: '16 Level (4-bit)' },
        { value: 32, label: '32 Level (5-bit)' }
      ]));
      box1.appendChild(ctrlSeg('quantMode', 'Kanal', [
        { value: 'rgb', label: 'RGB' },
        { value: 'gray', label: 'Gray' }
      ]));
      c.appendChild(box1);

      const box2 = document.createElement('div');
      box2.className = 'ctrl-subbox';
      box2.innerHTML = '<div class="ctrl-subbox-title">Panel C · RLE (Lossless)</div>';
      box2.appendChild(ctrlSeg('rleMode', 'Kanal', [
        { value: 'gray', label: 'Gray' },
        { value: 'rgb', label: 'RGB' }
      ]));
      box2.appendChild(ctrlCheck('rleBinary', 'Praproses Biner', true));
      if (p.rleBinary) box2.appendChild(ctrlRange('rleThreshold', 'Ambang (T)', 0, 255, 1));
      c.appendChild(box2);

      c.appendChild(ctrlSeg('compChartMetric', 'Metrik Grafik', [
        { value: 'bytes', label: 'Ukuran Byte' },
        { value: 'ratio', label: 'Rasio' }
      ]));
    }
  }

  /* ----------------------------------------------------------
     RENDER UTAMA: PROSES CITRA, METRIK, GRAFIK, & TEORI
     ---------------------------------------------------------- */
  function render() {
    if (!state.imageA) return;
    const t0 = performance.now();
    const srcA = state.imageA;
    const srcB = state.imageB;
    const m = state.module;
    const p = state.params;

    updateStageLayout();

    let out = srcA;
    let out2 = null;
    let baseA = srcA;
    let captionIn = `Citra Asli · ${state.imageAName}`;
    let captionOut = 'Citra Hasil';
    let captionOut2 = 'Pembanding';
    let badgeOut = 'PANEL B';
    let badgeOut2 = 'PANEL C';
    let metricsCards = [];
    let theoryCtx = { params: p };
    let vizMode = 'histogram';
    let extraHtml = '';
    let tableHtml = '';

    const histIn = A.computeHistograms(srcA);
    theoryCtx.histIn = histIn;

    // ── BAB 01: KONVERSI WARNA ──
    if (m === 'color:grayscale') {
      out = A.toGrayscale(srcA, p.grayMethod);
      captionOut = `Grayscale (${p.grayMethod})`;
      const histOut = A.computeHistograms(out);
      theoryCtx.histOut = histOut;
      metricsCards = [
        { label: 'Metode', val: p.grayMethod.toUpperCase(), sub: 'Pembobotan kanal', cls: 'highlight' },
        { label: 'Rata-rata', val: histOut.mean.toFixed(1), sub: 'Intensitas 0–255' },
        { label: 'Min / Max', val: `${histOut.min} / ${histOut.max}`, sub: 'Rentang tonal' },
        { label: 'Std Dev', val: histOut.std.toFixed(1), sub: 'Sebaran kontras' }
      ];
      setVizHeader('HISTOGRAM', 'Distribusi Intensitas Hasil Grayscale');
      C.drawHistogram(el.canvasChart, histOut, { mode: 'gray', showCdf: true });
    } else if (m === 'color:binary') {
      const tVal = p.binAuto ? A.computeOtsuThreshold(srcA) : p.binThreshold;
      out = A.toBinary(srcA, tVal, p.binInvert);
      let white = 0;
      for (let i = 0; i < out.data.length; i += 4) if (out.data[i] === 255) white++;
      const whitePct = (white / (out.width * out.height)) * 100;
      theoryCtx.usedThreshold = tVal;
      theoryCtx.whitePct = whitePct;
      captionOut = `Biner (T = ${tVal}${p.binInvert ? ', Invers' : ''})`;
      metricsCards = [
        { label: 'Threshold T', val: String(tVal), sub: p.binAuto ? 'Otsu Otomatis' : 'Manual', cls: 'highlight' },
        { label: 'Piksel Putih', val: `${whitePct.toFixed(1)}%`, sub: 'Nilai 255' },
        { label: 'Piksel Hitam', val: `${(100 - whitePct).toFixed(1)}%`, sub: 'Nilai 0' },
        { label: 'Kedalaman', val: '1 bit', sub: '2 tingkat intensitas' }
      ];
      setVizHeader('HISTOGRAM', 'Histogram Grayscale Asli + Distribusi Biner');
      C.drawHistogram(el.canvasChart, histIn, { mode: 'gray', showCdf: false });
    } else if (m === 'color:hsv') {
      const res = A.toHSV(srcA, p.hsvChannel);
      out = res.image;
      theoryCtx.hsvStats = res;
      captionOut = p.hsvChannel === 'all' ? 'Komposit HSV (H·S·V)' : `Kanal ${p.hsvChannel.toUpperCase()} (HSV)`;
      const hOut = A.computeHistograms(out);
      metricsCards = [
        { label: 'Rata-rata Hue', val: `${res.avgH.toFixed(1)}°`, sub: 'Sudut 0°–360°', cls: 'highlight' },
        { label: 'Saturation', val: `${res.avgS.toFixed(1)}%`, sub: 'Kepekatan warna' },
        { label: 'Value', val: `${res.avgV.toFixed(1)}%`, sub: 'Kecerahan maks' },
        { label: 'Kanal Aktif', val: p.hsvChannel.toUpperCase(), sub: 'Tampilan output' }
      ];
      setVizHeader('HISTOGRAM', `Histogram Output ${captionOut}`);
      C.drawHistogram(el.canvasChart, hOut, { mode: p.hsvChannel === 'all' ? 'rgb' : 'gray' });
    } else if (m === 'color:ycbcr') {
      const res = A.toYCbCr(srcA, p.ycbcrChannel);
      out = res.image;
      theoryCtx.ycbcrStats = res;
      captionOut = p.ycbcrChannel === 'all' ? 'Komposit YCbCr' : `Kanal ${p.ycbcrChannel.toUpperCase()} (YCbCr)`;
      const hOut = A.computeHistograms(out);
      metricsCards = [
        { label: 'Luma (Y)', val: res.avgY.toFixed(1), sub: 'Rata-rata cahaya', cls: 'highlight' },
        { label: 'Kroma Cb', val: res.avgCb.toFixed(1), sub: 'Selisih biru' },
        { label: 'Kroma Cr', val: res.avgCr.toFixed(1), sub: 'Selisih merah' },
        { label: 'Kanal Aktif', val: p.ycbcrChannel.toUpperCase(), sub: 'Tampilan output' }
      ];
      setVizHeader('HISTOGRAM', `Histogram Output ${captionOut}`);
      C.drawHistogram(el.canvasChart, hOut, { mode: p.ycbcrChannel === 'all' ? 'rgb' : 'gray' });

    // ── BAB 02: OPERASI PIKSEL ──
    } else if (m === 'pixel:arithmetic') {
      const sym = { add: '+', sub: '−', mul: '×', div: '÷' }[p.arithOp];
      out = A.arithmeticOp(srcA, srcB, p.arithOp, p.arithOperand, p.arithScalar, p.arithWeight);
      captionOut = `A ${sym} ${p.arithOperand === 'imageB' ? 'B' : p.arithScalar}`;
      const metrics = A.compareMetrics(srcA, out);
      theoryCtx.metrics = metrics;
      const hOut = A.computeHistograms(out);
      metricsCards = [
        { label: 'Operasi', val: captionOut, sub: 'Per-piksel RGB', cls: 'highlight' },
        { label: 'Rata-rata', val: hOut.mean.toFixed(1), sub: `Asli: ${histIn.mean.toFixed(1)}` },
        { label: 'MSE', val: metrics.mse.toFixed(2), sub: 'Kuadrat galat' },
        { label: 'PSNR', val: metrics.psnr === Infinity ? '∞' : `${metrics.psnr.toFixed(2)} dB`, sub: 'Fidelitas' }
      ];
      setVizHeader('HISTOGRAM', 'Perbandingan Distribusi Intensitas Asli vs Hasil');
      C.drawHistogram(el.canvasChart, hOut, { mode: 'gray', compareHist: histIn });
    } else if (m === 'pixel:logic') {
      out = A.logicOp(srcA, srcB, p.logicOp, p.logicMode, p.logicThreshold);
      captionOut = p.logicOp === 'not' ? 'NOT (A)' : `A ${p.logicOp.toUpperCase()} B (${p.logicMode})`;
      const hOut = A.computeHistograms(out);
      let active = 0;
      for (let i = 0; i < out.data.length; i += 4) if (out.data[i] > 127) active++;
      metricsCards = [
        { label: 'Gerbang', val: p.logicOp.toUpperCase(), sub: p.logicMode, cls: 'highlight' },
        { label: 'Piksel Aktif', val: `${((active / (out.width * out.height)) * 100).toFixed(1)}%`, sub: 'Intensitas > 127' },
        { label: 'Mean Output', val: hOut.mean.toFixed(1), sub: 'Skala 0–255' },
        { label: 'Entropi', val: `${hOut.entropy.toFixed(2)}`, sub: 'bit/piksel' }
      ];
      setVizHeader('HISTOGRAM', 'Histogram Hasil Operasi Logika');
      C.drawHistogram(el.canvasChart, hOut, { mode: p.logicMode === 'binary' ? 'gray' : 'rgb' });
    } else if (m === 'pixel:intensity') {
      out = A.intensityOp(srcA, p.brightness, p.contrast, p.negative);
      captionOut = `B:${p.brightness >= 0 ? '+' : ''}${p.brightness} · C:${p.contrast.toFixed(2)}×${p.negative ? ' · NEG' : ''}`;
      const hOut = A.computeHistograms(out);
      const metrics = A.compareMetrics(srcA, out);
      theoryCtx.metrics = metrics;
      metricsCards = [
        { label: 'Brightness', val: `${p.brightness >= 0 ? '+' : ''}${p.brightness}`, sub: 'Pergeseran', cls: 'highlight' },
        { label: 'Contrast', val: `${p.contrast.toFixed(2)}×`, sub: 'Penguatan tengah' },
        { label: 'Mean', val: `${histIn.mean.toFixed(1)} → ${hOut.mean.toFixed(1)}`, sub: 'Asli → Hasil' },
        { label: 'PSNR', val: metrics.psnr === Infinity ? '∞' : `${metrics.psnr.toFixed(2)} dB`, sub: 'Terhadap asli' }
      ];
      setVizHeader('HISTOGRAM', 'Perbandingan Histogram Sebelum vs Sesudah');
      C.drawHistogram(el.canvasChart, hOut, { mode: 'gray', compareHist: histIn });
    } else if (m === 'pixel:threshold') {
      if (p.threshMode === 'global') {
        const tVal = p.threshOtsu ? A.computeOtsuThreshold(srcA) : p.threshValue;
        out = A.toBinary(srcA, tVal);
        captionOut = `Global Threshold (T=${tVal})`;
        metricsCards = [
          { label: 'Mode', val: 'GLOBAL', sub: p.threshOtsu ? 'Otsu otomatis' : 'Manual', cls: 'highlight' },
          { label: 'Ambang T', val: String(tVal), sub: 'Seragam seluruh citra' }
        ];
      } else {
        out = A.adaptiveThreshold(srcA, p.adaptBlock, p.adaptC);
        captionOut = `Adaptive (${p.adaptBlock}×${p.adaptBlock}, C=${p.adaptC})`;
        metricsCards = [
          { label: 'Mode', val: 'ADAPTIVE', sub: 'Integral Image', cls: 'highlight' },
          { label: 'Jendela', val: `${p.adaptBlock}×${p.adaptBlock}`, sub: `Konstanta C = ${p.adaptC}` }
        ];
      }
      let white = 0;
      for (let i = 0; i < out.data.length; i += 4) if (out.data[i] === 255) white++;
      metricsCards.push(
        { label: 'Putih (255)', val: `${((white / (out.width * out.height)) * 100).toFixed(1)}%`, sub: 'Objek/latar terang' },
        { label: 'Hitam (0)', val: `${(100 - (white / (out.width * out.height)) * 100).toFixed(1)}%`, sub: 'Objek/latar gelap' }
      );
      setVizHeader('HISTOGRAM', 'Histogram Grayscale Masukan');
      C.drawHistogram(el.canvasChart, histIn, { mode: 'gray', showCdf: true });

    // ── BAB 03: HISTOGRAM CITRA ──
    } else if (m === 'hist:analysis') {
      out = A.toGrayscale(srcA, 'luminosity');
      captionOut = 'Citra Luminansi (Referensi Analisis)';
      metricsCards = [
        { label: 'Mean', val: histIn.mean.toFixed(1), sub: 'Rata-rata', cls: 'highlight' },
        { label: 'Median', val: String(histIn.median), sub: 'Nilai tengah' },
        { label: 'Std Dev', val: histIn.std.toFixed(1), sub: 'Kontras global' },
        { label: 'Entropi', val: `${histIn.entropy.toFixed(2)}`, sub: 'bit/piksel' },
        { label: 'Rentang', val: `${histIn.min}–${histIn.max}`, sub: `Lebar: ${histIn.max - histIn.min}` }
      ];
      setVizHeader('HISTOGRAM', `Histogram ${p.histView === 'rgb' ? 'RGB' : p.histView === 'norm' ? 'Normalisasi (PDF)' : 'Grayscale'}`);
      C.drawHistogram(el.canvasChart, histIn, { mode: p.histView, showCdf: p.histCdf });
    } else if (m === 'hist:stretch') {
      const res = A.histogramStretch(srcA, p.stretchClip);
      out = res.image;
      const histOut = A.computeHistograms(out);
      theoryCtx.histOut = histOut;
      captionOut = `Histogram Stretching (Clip ${p.stretchClip}%)`;
      metricsCards = [
        { label: 'Rentang Asli', val: `${histIn.min}–${histIn.max}`, sub: `Lebar ${histIn.max - histIn.min}` },
        { label: 'Rentang Hasil', val: `${histOut.min}–${histOut.max}`, sub: `Lebar ${histOut.max - histOut.min}`, cls: 'highlight' },
        { label: 'Std Dev', val: `${histIn.std.toFixed(1)} → ${histOut.std.toFixed(1)}`, sub: 'Peningkatan kontras' },
        { label: 'Entropi', val: `${histOut.entropy.toFixed(2)}`, sub: `Asli: ${histIn.entropy.toFixed(2)}` }
      ];
      setVizHeader('HISTOGRAM', 'Perbandingan Histogram: Asli vs Stretching');
      C.drawHistogram(el.canvasChart, histOut, { mode: 'gray', compareHist: histIn, showCdf: true });
    } else if (m === 'hist:match') {
      const res = A.histogramMatch(srcA, srcB, p.matchTarget, p.matchColorMode);
      out = res.image;
      const histOut = A.computeHistograms(out);
      theoryCtx.histOut = histOut;
      captionOut = `Matching → ${p.matchTarget === 'imageB' ? state.imageBName : p.matchTarget}`;
      metricsCards = [
        { label: 'Target', val: p.matchTarget === 'imageB' ? 'CITRA B' : p.matchTarget.toUpperCase(), sub: p.matchColorMode, cls: 'highlight' },
        { label: 'Mean', val: `${histIn.mean.toFixed(1)} → ${histOut.mean.toFixed(1)}`, sub: 'Asli → Hasil' },
        { label: 'Std Dev', val: `${histIn.std.toFixed(1)} → ${histOut.std.toFixed(1)}`, sub: 'Asli → Hasil' },
        { label: 'Entropi', val: `${histOut.entropy.toFixed(2)}`, sub: 'bit/piksel' }
      ];
      setVizHeader('HISTOGRAM', 'Perbandingan Histogram: Asli vs Matching');
      C.drawHistogram(el.canvasChart, histOut, { mode: 'gray', compareHist: histIn, showCdf: true });

    // ── BAB 04: TRANSFORMASI GEOMETRI ──
    } else if (m === 'geom:translate') {
      out = A.translateImage(srcA, p.tx, p.ty);
      captionOut = `Translasi (tx=${p.tx}, ty=${p.ty})`;
      metricsCards = [
        { label: 'tx', val: `${p.tx} px`, sub: 'Sumbu X', cls: 'highlight' },
        { label: 'ty', val: `${p.ty} px`, sub: 'Sumbu Y' },
        { label: 'Dimensi', val: `${out.width}×${out.height}`, sub: 'Tetap' }
      ];
      setVizHeader('HISTOGRAM', 'Histogram Hasil Translasi');
      C.drawHistogram(el.canvasChart, A.computeHistograms(out), { mode: 'gray' });
    } else if (m === 'geom:rotate') {
      out = A.rotateImage(srcA, p.rotAngle, p.rotInterp);
      captionOut = `Rotasi ${p.rotAngle}° (${p.rotInterp})`;
      metricsCards = [
        { label: 'Sudut θ', val: `${p.rotAngle}°`, sub: 'Pusat kanvas', cls: 'highlight' },
        { label: 'Interpolasi', val: p.rotInterp.toUpperCase(), sub: 'Pemetaan balik' },
        { label: 'Dimensi', val: `${out.width}×${out.height}`, sub: 'Piksel' }
      ];
      setVizHeader('HISTOGRAM', 'Histogram Hasil Rotasi');
      C.drawHistogram(el.canvasChart, A.computeHistograms(out), { mode: 'gray' });
    } else if (m === 'geom:scale') {
      const sy = p.scaleLock ? p.scaleX : p.scaleY;
      out = A.scaleImage(srcA, p.scaleX, sy, p.scaleInterp);
      captionOut = `Scaling (${p.scaleX.toFixed(2)}×, ${sy.toFixed(2)}×)`;
      metricsCards = [
        { label: 'Asli', val: `${srcA.width}×${srcA.height}`, sub: 'Piksel sumber' },
        { label: 'Baru', val: `${out.width}×${out.height}`, sub: 'Piksel hasil', cls: 'highlight' },
        { label: 'Rasio Piksel', val: `${((out.width * out.height) / (srcA.width * srcA.height)).toFixed(2)}×`, sub: 'Total luas' },
        { label: 'Interpolasi', val: p.scaleInterp.toUpperCase(), sub: 'Resampling' }
      ];
      setVizHeader('HISTOGRAM', 'Histogram Hasil Scaling');
      C.drawHistogram(el.canvasChart, A.computeHistograms(out), { mode: 'gray' });
    } else if (m === 'geom:flip') {
      out = A.flipImage(srcA, p.flipMode);
      captionOut = `Flipping (${p.flipMode})`;
      metricsCards = [
        { label: 'Mode Flip', val: p.flipMode.toUpperCase(), sub: 'Cermin sumbu', cls: 'highlight' },
        { label: 'Dimensi', val: `${out.width}×${out.height}`, sub: 'Tidak berubah' },
        { label: 'MSE vs Asli', val: A.compareMetrics(srcA, out).mse.toFixed(1), sub: 'Pergeseran posisi' }
      ];
      setVizHeader('HISTOGRAM', 'Histogram Tetap Identik Setelah Flipping');
      C.drawHistogram(el.canvasChart, A.computeHistograms(out), { mode: 'gray' });

    // ── BAB 05: PERBAIKAN CITRA (PERBAIKAN KUALITAS VISUAL) ──
    } else if (m === 'enhance:sharpen') {
      const kObj = A.buildSharpenKernel(p.sharpVariant, p.sharpStrength);
      out = A.convolve(srcA, kObj.kernel);
      const sIn = A.computeSharpness(srcA);
      const sOut = A.computeSharpness(out);
      const metrics = A.compareMetrics(srcA, out);
      theoryCtx.metrics = metrics;
      theoryCtx.sharpStats = { in: sIn, out: sOut };
      captionOut = `Sharpening (${p.sharpVariant}, α=${p.sharpStrength.toFixed(1)})`;
      metricsCards = [
        { label: 'Ketajaman Asli', val: sIn.toFixed(0), sub: 'Var. Laplacian' },
        { label: 'Ketajaman Hasil', val: sOut.toFixed(0), sub: `${(((sOut - sIn) / Math.max(1, sIn)) * 100).toFixed(1)}% perubahan`, cls: 'highlight' },
        { label: 'MSE', val: metrics.mse.toFixed(2), sub: 'Deviasi kuadrat' },
        { label: 'PSNR', val: `${metrics.psnr.toFixed(2)} dB`, sub: 'Fidelitas' }
      ];
      setVizHeader('KERNEL', `Histogram & Matriks Kernel Sharpening 3×3 (${p.sharpVariant})`);
      C.drawHistogram(el.canvasChart, A.computeHistograms(out), { mode: 'gray', compareHist: histIn });
      extraHtml = renderKernelBox('Matriks Kernel Penajaman (3×3)', kObj.kernel, true);
    } else if (m === 'enhance:smooth') {
      const kObj = A.buildSmoothKernel(p.smoothType, p.smoothSize);
      out = A.convolve(srcA, kObj.kernel);
      const sIn = A.computeSharpness(srcA);
      const sOut = A.computeSharpness(out);
      const metrics = A.compareMetrics(srcA, out);
      theoryCtx.metrics = metrics;
      theoryCtx.sharpStats = { in: sIn, out: sOut };
      captionOut = `Smoothing (${p.smoothType} ${p.smoothSize}×${p.smoothSize})`;
      metricsCards = [
        { label: 'Ketajaman Asli', val: sIn.toFixed(0), sub: 'Var. Laplacian' },
        { label: 'Ketajaman Hasil', val: sOut.toFixed(0), sub: `${(((sOut - sIn) / Math.max(1, sIn)) * 100).toFixed(1)}% perubahan`, cls: 'info' },
        { label: 'MSE', val: metrics.mse.toFixed(2), sub: 'Deviasi kuadrat' },
        { label: 'PSNR', val: `${metrics.psnr.toFixed(2)} dB`, sub: 'Fidelitas' }
      ];
      setVizHeader('KERNEL', `Histogram & Matriks Kernel ${p.smoothType} ${p.smoothSize}×${p.smoothSize}`);
      C.drawHistogram(el.canvasChart, A.computeHistograms(out), { mode: 'gray', compareHist: histIn });
      extraHtml = renderKernelBox(`Matriks Kernel ${p.smoothType.toUpperCase()} (${p.smoothSize}×${p.smoothSize})`, kObj.kernel, false);
    } else if (m === 'enhance:compare') {
      const kSharp = A.buildSharpenKernel(p.sharpVariant, p.sharpStrength);
      const kSmooth = A.buildSmoothKernel(p.smoothType, p.smoothSize);
      out = A.convolve(srcA, kSharp.kernel);
      out2 = A.convolve(srcA, kSmooth.kernel);
      const sIn = A.computeSharpness(srcA);
      const sSharp = A.computeSharpness(out);
      const sSmooth = A.computeSharpness(out2);
      const mSharp = A.compareMetrics(srcA, out);
      const mSmooth = A.compareMetrics(srcA, out2);

      badgeOut = 'SHARPENING';
      badgeOut2 = 'SMOOTHING';
      captionOut = `${p.sharpVariant} · α=${p.sharpStrength.toFixed(1)}`;
      captionOut2 = `${p.smoothType} · ${p.smoothSize}×${p.smoothSize}`;

      theoryCtx.cmpEnhance = {
        sIn,
        sharp: { sharpness: sSharp, metrics: mSharp },
        smooth: { sharpness: sSmooth, metrics: mSmooth }
      };

      metricsCards = [
        { label: 'Ketajaman Asli', val: sIn.toFixed(0), sub: 'Baseline' },
        { label: 'Sharpening', val: sSharp.toFixed(0), sub: `PSNR ${mSharp.psnr.toFixed(2)} dB`, cls: 'highlight' },
        { label: 'Smoothing', val: sSmooth.toFixed(0), sub: `PSNR ${mSmooth.psnr.toFixed(2)} dB`, cls: 'info' },
        { label: 'Selisih Tajam', val: `${(sSharp - sSmooth).toFixed(0)}`, sub: 'Sharpen − Smooth' }
      ];

      setVizHeader('PERBANDINGAN', 'Perbandingan Ketajaman (Variansi Laplacian)');
      C.drawComparisonBars(el.canvasChart, 'SKOR KETAJAMAN CITRA (MAKIN TINGGI = MAKIN TAJAM)', [
        { label: 'Citra Asli', value: sIn, display: `${sIn.toFixed(0)}`, color: '#a8a29e' },
        { label: `Sharpening (${p.sharpVariant})`, value: sSharp, display: `${sSharp.toFixed(0)}`, color: '#ffd60a' },
        { label: `Smoothing (${p.smoothType} ${p.smoothSize}×${p.smoothSize})`, value: sSmooth, display: `${sSmooth.toFixed(0)}`, color: '#0077b6' }
      ]);

      extraHtml = renderKernelBox('Kernel Sharpening (3×3)', kSharp.kernel, true) +
        renderKernelBox(`Kernel Smoothing (${p.smoothSize}×${p.smoothSize})`, kSmooth.kernel, false);

      tableHtml = `
        <table class="manga-table">
          <thead><tr><th>Metode</th><th>Ketajaman</th><th>MSE</th><th>PSNR</th><th>MAE</th></tr></thead>
          <tbody>
            <tr><td>Asli</td><td>${sIn.toFixed(0)}</td><td>0.00</td><td>∞</td><td>0.00</td></tr>
            <tr><td><b>Sharpening</b></td><td>${sSharp.toFixed(0)}</td><td>${mSharp.mse.toFixed(2)}</td><td>${mSharp.psnr.toFixed(2)} dB</td><td>${mSharp.mae.toFixed(2)}</td></tr>
            <tr><td><b>Smoothing</b></td><td>${sSmooth.toFixed(0)}</td><td>${mSmooth.mse.toFixed(2)}</td><td>${mSmooth.psnr.toFixed(2)} dB</td><td>${mSmooth.mae.toFixed(2)}</td></tr>
          </tbody>
        </table>
      `;

    // ── BAB 06: PEMAMPATAN CITRA (QUANTIZATION + RLE) ──
    } else if (m === 'compress:quantization') {
      const q = A.quantizeImage(srcA, p.quantLevels, p.quantMode);
      baseA = q.refImage;
      out = q.image;
      theoryCtx.quant = q;
      captionIn = p.quantMode === 'gray' ? 'Citra Grayscale Asli' : `Citra Asli · ${state.imageAName}`;
      captionOut = `Quantization ${q.levels} Level (${p.quantMode.toUpperCase()})`;
      metricsCards = [
        { label: 'Ukuran Asli', val: T.formatBytes(q.rawBytes), sub: `${p.quantMode === 'gray' ? 8 : 24} bpp` },
        { label: 'Estimasi Hasil', val: T.formatBytes(q.compressedBytes), sub: `${q.bpp.toFixed(1)} bpp`, cls: 'highlight' },
        { label: 'Rasio / Hemat', val: `${q.ratio.toFixed(2)}:1`, sub: `Hemat ${q.savingPct.toFixed(1)}%`, cls: 'good' },
        { label: 'MSE / PSNR', val: `${q.psnr.toFixed(2)} dB`, sub: `MSE: ${q.mse.toFixed(2)}` }
      ];
      setVizHeader('QUANTIZATION', `Histogram & Palet Level Kuantisasi (Δ = ${q.step.toFixed(1)})`);
      C.drawHistogram(el.canvasChart, A.computeHistograms(out), { mode: p.quantMode === 'gray' ? 'gray' : 'rgb' });
      extraHtml = renderQuantStrip(q.palette, q.step);
    } else if (m === 'compress:rle') {
      const r = A.rleCompress(srcA, p.rleMode, p.rleBinary, p.rleThreshold);
      baseA = r.refImage;
      out = r.image;
      theoryCtx.rle = r;
      captionIn = `Input RLE (${r.mode.toUpperCase()})`;
      captionOut = `Hasil Dekode RLE (Lossless)`;
      metricsCards = [
        { label: 'Ukuran Asli', val: T.formatBytes(r.rawBytes), sub: `${r.totalRuns.toLocaleString('id-ID')} run` },
        { label: 'Ukuran RLE', val: T.formatBytes(r.compressedBytes), sub: `${r.bpp.toFixed(2)} bpp`, cls: r.savingPct >= 0 ? 'good' : 'highlight' },
        { label: 'Rasio / Hemat', val: `${r.ratio.toFixed(2)}:1`, sub: `${r.savingPct >= 0 ? 'Hemat' : 'Ekspansi'} ${Math.abs(r.savingPct).toFixed(1)}%` },
        { label: 'Verifikasi', val: 'PSNR ∞', sub: `MSE = ${r.mse.toFixed(4)}`, cls: 'good' }
      ];
      setVizHeader('RLE STREAM', 'Perbandingan Ukuran Byte: Data Asli vs Hasil RLE');
      C.drawComparisonBars(el.canvasChart, 'EFISIENSI UKURAN DATA RUN-LENGTH ENCODING (LOSSLESS)', [
        { label: 'Ukuran Asli (Raw)', value: r.rawBytes, display: T.formatBytes(r.rawBytes), color: '#a8a29e' },
        { label: `Hasil RLE (${r.mode})`, value: r.compressedBytes, display: T.formatBytes(r.compressedBytes), color: r.savingPct >= 0 ? '#15803d' : '#e63946' }
      ]);
      extraHtml = renderRleStreamBox(r.sampleRuns, r.totalRuns, r.avgRunLen);
    } else if (m === 'compress:compare') {
      const q = A.quantizeImage(srcA, p.quantLevels, p.quantMode);
      const r = A.rleCompress(srcA, p.rleMode, p.rleBinary, p.rleThreshold);
      out = q.image;
      out2 = r.image;
      theoryCtx.quant = q;
      theoryCtx.rle = r;
      badgeOut = 'QUANTIZATION';
      badgeOut2 = 'RLE LOSSLESS';
      captionOut = `Lossy · ${q.levels} lvl (${T.formatBytes(q.compressedBytes)})`;
      captionOut2 = `Lossless · ${r.mode} (${T.formatBytes(r.compressedBytes)})`;

      metricsCards = [
        { label: 'Quantization', val: T.formatBytes(q.compressedBytes), sub: `Rasio ${q.ratio.toFixed(2)}:1 · ${q.psnr.toFixed(1)} dB`, cls: 'highlight' },
        { label: 'RLE (Lossless)', val: T.formatBytes(r.compressedBytes), sub: `Rasio ${r.ratio.toFixed(2)}:1 · PSNR ∞`, cls: r.savingPct >= 0 ? 'good' : 'info' },
        { label: 'Hemat Quant.', val: `${q.savingPct.toFixed(1)}%`, sub: `MSE ${q.mse.toFixed(1)}` },
        { label: 'Hemat RLE', val: `${r.savingPct.toFixed(1)}%`, sub: `${r.totalRuns.toLocaleString('id-ID')} run` }
      ];

      setVizHeader('PERBANDINGAN', p.compChartMetric === 'ratio' ? 'Perbandingan Rasio Kompresi' : 'Perbandingan Ukuran Byte Data');
      if (p.compChartMetric === 'ratio') {
        C.drawComparisonBars(el.canvasChart, 'RASIO KOMPRESI (MAKIN TINGGI = MAKIN HEMAT)', [
          { label: 'Tanpa Kompresi (Baseline)', value: 1, display: '1.00 : 1', color: '#a8a29e' },
          { label: `Quantization (${q.levels} lvl, Lossy)`, value: q.ratio, display: `${q.ratio.toFixed(2)} : 1`, color: '#ffd60a' },
          { label: `RLE (${r.mode}, Lossless)`, value: r.ratio, display: `${r.ratio.toFixed(2)} : 1`, color: r.savingPct >= 0 ? '#15803d' : '#e63946' }
        ]);
      } else {
        C.drawComparisonBars(el.canvasChart, 'ESTIMASI UKURAN DATA BYTE (MAKIN KECIL = MAKIN HEMAT)', [
          { label: `Raw (${p.quantMode === 'gray' ? 'Gray' : 'RGB'})`, value: q.rawBytes, display: T.formatBytes(q.rawBytes), color: '#a8a29e' },
          { label: `Quantization (${q.levels} lvl, Lossy)`, value: q.compressedBytes, display: T.formatBytes(q.compressedBytes), color: '#ffd60a' },
          { label: `RLE (${r.mode}, Lossless)`, value: r.compressedBytes, display: T.formatBytes(r.compressedBytes), color: r.savingPct >= 0 ? '#15803d' : '#e63946' }
        ]);
      }

      extraHtml = renderQuantStrip(q.palette, q.step) + renderRleStreamBox(r.sampleRuns, r.totalRuns, r.avgRunLen);

      tableHtml = `
        <table class="manga-table">
          <thead><tr><th>Metode</th><th>Sifat</th><th>Ukuran</th><th>Rasio</th><th>MSE</th><th>PSNR</th></tr></thead>
          <tbody>
            <tr><td><b>Quantization</b></td><td>Lossy</td><td>${T.formatBytes(q.compressedBytes)}</td><td>${q.ratio.toFixed(2)}:1</td><td>${q.mse.toFixed(2)}</td><td>${q.psnr.toFixed(2)} dB</td></tr>
            <tr><td><b>RLE</b></td><td>Lossless</td><td>${T.formatBytes(r.compressedBytes)}</td><td>${r.ratio.toFixed(2)}:1</td><td>0.00</td><td>∞</td></tr>
          </tbody>
        </table>
      `;
    }

    // Simpan & lukis kanvas
    state.lastBaseA = baseA;
    state.lastOutput = out;
    state.lastOutput2 = out2;

    el.captionInput.textContent = captionIn;
    el.captionOutput.textContent = captionOut;
    el.captionOutput2.textContent = captionOut2;
    el.badgeOutput.textContent = badgeOut;
    el.badgeOutput2.textContent = badgeOut2;

    putImage(el.canvasInput, baseA);
    putImage(el.canvasOutput, out);
    if (out2) putImage(el.canvasOutput2, out2);

    if (state.viewMode === 'split') {
      putImage(el.canvasSplitBefore, baseA);
      putImage(el.canvasSplitAfter, out);
    }

    // Render metrik
    el.metricsStrip.innerHTML = metricsCards.map((mc) => `
      <div class="metric-card ${mc.cls || ''}">
        <span class="metric-label">${mc.label}</span>
        <span class="metric-val">${mc.val}</span>
        <span class="metric-sub">${mc.sub || ''}</span>
      </div>
    `).join('');

    // Render extra visualisasi
    if (extraHtml) {
      el.vizExtra.innerHTML = extraHtml;
      el.vizExtra.classList.remove('hidden');
    } else {
      el.vizExtra.innerHTML = '';
      el.vizExtra.classList.add('hidden');
    }

    // Render teori & analisis dinamis
    const info = T.THEORY_DB[m];
    if (info) {
      el.theoryHeading.textContent = info.title;
      el.theorySummary.textContent = info.summary;
      el.theoryFormula.textContent = info.formula;
      el.theorySteps.innerHTML = info.steps.map((s) => `<li>${s}</li>`).join('');
    }
    const analysisItems = T.buildDynamicAnalysis(m, theoryCtx);
    el.theoryAnalysis.innerHTML = analysisItems.map((it) => `
      <div class="analysis-item ${it.type || ''}">${it.text}</div>
    `).join('');

    if (tableHtml) {
      el.theoryTableWrap.innerHTML = tableHtml;
      el.theoryTableWrap.classList.remove('hidden');
    } else {
      el.theoryTableWrap.innerHTML = '';
      el.theoryTableWrap.classList.add('hidden');
    }

    // Update status metadata
    const dt = performance.now() - t0;
    el.renderTimeBadge.textContent = `${dt.toFixed(1)} ms`;
    el.metaDimA.textContent = `${srcA.width}×${srcA.height}`;
    el.metaDimB.textContent = srcB ? `${srcB.width}×${srcB.height}` : '—';
    el.metaDimOut.textContent = `${out.width}×${out.height}`;
  }

  function setVizHeader(badge, title) {
    el.vizBadge.textContent = badge;
    el.vizTitle.textContent = title;
  }

  function renderKernelBox(title, kernel, highlightCenter) {
    const size = kernel.length;
    const mid = Math.floor(size / 2);
    const cells = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const v = kernel[r][c];
        const cls = (highlightCenter && r === mid && c === mid) ? 'center' : (v < 0 ? 'neg' : '');
        const txt = Math.abs(v) < 0.01 ? '0' : (Number.isInteger(v) ? String(v) : v.toFixed(2));
        cells.push(`<span class="kernel-cell ${cls}">${txt}</span>`);
      }
    }
    return `
      <div class="extra-box">
        <h4>${title}</h4>
        <div class="kernel-grid" style="grid-template-columns: repeat(${size}, auto);">
          ${cells.join('')}
        </div>
      </div>
    `;
  }

  function renderRleStreamBox(sampleRuns, totalRuns, avgRunLen) {
    const tokens = sampleRuns.map(([v, len]) => `
      <span class="rle-token">
        <span class="rle-val"><span class="rle-swatch" style="background:rgb(${v},${v},${v})"></span>${v}</span>
        <span class="rle-len">×${len}</span>
      </span>
    `).join('');
    return `
      <div class="extra-box">
        <h4>Sampel Token RLE (36 dari ${totalRuns.toLocaleString('id-ID')} run · rata-rata ${avgRunLen.toFixed(2)} px/run)</h4>
        <div class="rle-stream">${tokens}</div>
      </div>
    `;
  }

  function renderQuantStrip(palette, step) {
    const blocks = palette.map((v) => `<span class="quant-step" title="Nilai wakil: ${v}" style="background:rgb(${v},${v},${v})"></span>`).join('');
    return `
      <div class="extra-box">
        <h4>Tingkat Kuantisasi (${palette.length} level · step Δ = ${step.toFixed(1)})</h4>
        <div class="quant-strip">${blocks}</div>
      </div>
    `;
  }

  // Boot
  document.addEventListener('DOMContentLoaded', () => {
    cacheElements();
    initTheme();
    initSamples();
    initMenuBar();
    initViewControls();
    selectModule('color:grayscale');
  });
})();
