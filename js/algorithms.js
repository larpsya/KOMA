/* ============================================================
   KOMA PCD — Implementasi Algoritma Pengolahan Citra Digital
   100% Manual Per-Piksel (Canvas ImageData)
   ============================================================ */
(function () {
  function clamp(v, min = 0, max = 255) {
    return v < min ? min : v > max ? max : v;
  }

  function cloneImageData(src) {
    return new ImageData(new Uint8ClampedArray(src.data), src.width, src.height);
  }

  function createEmpty(w, h, fillAlpha = 255) {
    const out = new ImageData(w, h);
    if (fillAlpha > 0) {
      for (let i = 3; i < out.data.length; i += 4) out.data[i] = fillAlpha;
    }
    return out;
  }

  function resizeNearest(src, targetW, targetH) {
    if (src.width === targetW && src.height === targetH) return cloneImageData(src);
    const out = createEmpty(targetW, targetH);
    const sx = src.width / targetW;
    const sy = src.height / targetH;
    for (let y = 0; y < targetH; y++) {
      const oy = Math.min(src.height - 1, Math.floor(y * sy));
      for (let x = 0; x < targetW; x++) {
        const ox = Math.min(src.width - 1, Math.floor(x * sx));
        const si = (oy * src.width + ox) * 4;
        const di = (y * targetW + x) * 4;
        out.data[di] = src.data[si];
        out.data[di + 1] = src.data[si + 1];
        out.data[di + 2] = src.data[si + 2];
        out.data[di + 3] = src.data[si + 3];
      }
    }
    return out;
  }

  function luminance(r, g, b, method = 'luminosity') {
    if (method === 'average') return (r + g + b) / 3;
    if (method === 'lightness') return (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  /* ----------------------------------------------------------
     KONVERSI WARNA (RGB -> Grayscale, Biner, HSV, YCbCr)
     ---------------------------------------------------------- */
  function rgbToHsvPixel(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
      if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
      else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
      else h = 60 * ((rn - gn) / delta + 4);
    }
    if (h < 0) h += 360;
    const s = max === 0 ? 0 : delta / max;
    const v = max;
    return { h, s, v };
  }

  function rgbToYcbcrPixel(r, g, b) {
    const y = 0.299 * r + 0.587 * g + 0.114 * b;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    return {
      y: clamp(y),
      cb: clamp(cb),
      cr: clamp(cr)
    };
  }

  function toGrayscale(src, method = 'luminosity') {
    const out = createEmpty(src.width, src.height);
    const d = src.data;
    const o = out.data;
    for (let i = 0; i < d.length; i += 4) {
      const g = clamp(Math.round(luminance(d[i], d[i + 1], d[i + 2], method)));
      o[i] = g;
      o[i + 1] = g;
      o[i + 2] = g;
      o[i + 3] = 255;
    }
    return out;
  }

  function computeOtsuThreshold(src) {
    const hist = new Uint32Array(256);
    const d = src.data;
    const total = src.width * src.height;
    for (let i = 0; i < d.length; i += 4) {
      const g = clamp(Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]));
      hist[g]++;
    }
    let sum = 0;
    for (let t = 0; t < 256; t++) sum += t * hist[t];

    let sumB = 0;
    let wB = 0;
    let maxVar = -1;
    let bestT = 127;

    for (let t = 0; t < 256; t++) {
      wB += hist[t];
      if (wB === 0) continue;
      const wF = total - wB;
      if (wF === 0) break;
      sumB += t * hist[t];
      const mB = sumB / wB;
      const mF = (sum - sumB) / wF;
      const between = wB * wF * (mB - mF) * (mB - mF);
      if (between > maxVar) {
        maxVar = between;
        bestT = t;
      }
    }
    return bestT;
  }

  function toBinary(src, threshold = 128, invert = false) {
    const out = createEmpty(src.width, src.height);
    const d = src.data;
    const o = out.data;
    for (let i = 0; i < d.length; i += 4) {
      const g = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      let val = g >= threshold ? 255 : 0;
      if (invert) val = 255 - val;
      o[i] = val;
      o[i + 1] = val;
      o[i + 2] = val;
      o[i + 3] = 255;
    }
    return out;
  }

  function toHSV(src, channel = 'all') {
    const out = createEmpty(src.width, src.height);
    const d = src.data;
    const o = out.data;
    let sumH = 0, sumS = 0, sumV = 0;
    const n = src.width * src.height;

    for (let i = 0; i < d.length; i += 4) {
      const { h, s, v } = rgbToHsvPixel(d[i], d[i + 1], d[i + 2]);
      const hByte = clamp(Math.round((h / 360) * 255));
      const sByte = clamp(Math.round(s * 255));
      const vByte = clamp(Math.round(v * 255));
      sumH += h;
      sumS += s * 100;
      sumV += v * 100;

      if (channel === 'h') {
        o[i] = hByte; o[i + 1] = hByte; o[i + 2] = hByte;
      } else if (channel === 's') {
        o[i] = sByte; o[i + 1] = sByte; o[i + 2] = sByte;
      } else if (channel === 'v') {
        o[i] = vByte; o[i + 1] = vByte; o[i + 2] = vByte;
      } else {
        o[i] = hByte;
        o[i + 1] = sByte;
        o[i + 2] = vByte;
      }
      o[i + 3] = 255;
    }
    return { image: out, avgH: sumH / n, avgS: sumS / n, avgV: sumV / n };
  }

  function toYCbCr(src, channel = 'all') {
    const out = createEmpty(src.width, src.height);
    const d = src.data;
    const o = out.data;
    let sumY = 0, sumCb = 0, sumCr = 0;
    const n = src.width * src.height;

    for (let i = 0; i < d.length; i += 4) {
      const { y, cb, cr } = rgbToYcbcrPixel(d[i], d[i + 1], d[i + 2]);
      const yb = Math.round(y);
      const cbb = Math.round(cb);
      const crb = Math.round(cr);
      sumY += yb;
      sumCb += cbb;
      sumCr += crb;

      if (channel === 'y') {
        o[i] = yb; o[i + 1] = yb; o[i + 2] = yb;
      } else if (channel === 'cb') {
        o[i] = cbb; o[i + 1] = cbb; o[i + 2] = cbb;
      } else if (channel === 'cr') {
        o[i] = crb; o[i + 1] = crb; o[i + 2] = crb;
      } else {
        o[i] = yb;
        o[i + 1] = cbb;
        o[i + 2] = crb;
      }
      o[i + 3] = 255;
    }
    return { image: out, avgY: sumY / n, avgCb: sumCb / n, avgCr: sumCr / n };
  }

  /* ----------------------------------------------------------
     OPERASI PIKSEL: Aritmetika, Logika, Intensitas, Ambang
     ---------------------------------------------------------- */
  function arithmeticOp(srcA, srcB, op = 'add', operand = 'imageB', scalar = 40, weight = 0.5) {
    const out = createEmpty(srcA.width, srcA.height);
    const b = operand === 'imageB' ? resizeNearest(srcB, srcA.width, srcA.height) : null;
    const dA = srcA.data;
    const dB = b ? b.data : null;
    const o = out.data;

    for (let i = 0; i < dA.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const a = dA[i + c];
        let val = a;
        if (operand === 'scalar') {
          if (op === 'add') val = a + scalar;
          else if (op === 'sub') val = a - scalar;
          else if (op === 'mul') val = a * scalar;
          else if (op === 'div') val = a / Math.max(0.05, scalar);
        } else {
          const bv = dB[i + c];
          if (op === 'add') val = a * (1 - weight) + bv * weight;
          else if (op === 'sub') val = Math.abs(a - bv);
          else if (op === 'mul') val = (a * bv) / 255;
          else if (op === 'div') val = (a / Math.max(1, bv)) * 255;
        }
        o[i + c] = clamp(Math.round(val));
      }
      o[i + 3] = 255;
    }
    return out;
  }

  function logicOp(srcA, srcB, op = 'and', mode = 'binary', threshold = 128) {
    const out = createEmpty(srcA.width, srcA.height);
    const b = resizeNearest(srcB, srcA.width, srcA.height);
    const dA = srcA.data;
    const dB = b.data;
    const o = out.data;

    for (let i = 0; i < dA.length; i += 4) {
      if (mode === 'binary') {
        const ga = 0.299 * dA[i] + 0.587 * dA[i + 1] + 0.114 * dA[i + 2] >= threshold ? 1 : 0;
        const gb = 0.299 * dB[i] + 0.587 * dB[i + 1] + 0.114 * dB[i + 2] >= threshold ? 1 : 0;
        let bit = 0;
        if (op === 'and') bit = ga & gb;
        else if (op === 'or') bit = ga | gb;
        else if (op === 'not') bit = ga ? 0 : 1;
        else if (op === 'xor') bit = ga ^ gb;
        const v = bit ? 255 : 0;
        o[i] = v; o[i + 1] = v; o[i + 2] = v;
      } else {
        for (let c = 0; c < 3; c++) {
          const av = dA[i + c];
          const bv = dB[i + c];
          let v = av;
          if (op === 'and') v = av & bv;
          else if (op === 'or') v = av | bv;
          else if (op === 'not') v = 255 - av;
          else if (op === 'xor') v = av ^ bv;
          o[i + c] = v;
        }
      }
      o[i + 3] = 255;
    }
    return out;
  }

  function intensityOp(src, brightness = 0, contrast = 1, negative = false) {
    const out = createEmpty(src.width, src.height);
    const d = src.data;
    const o = out.data;
    for (let i = 0; i < d.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        let v = (d[i + c] - 128) * contrast + 128 + brightness;
        v = clamp(Math.round(v));
        if (negative) v = 255 - v;
        o[i + c] = v;
      }
      o[i + 3] = 255;
    }
    return out;
  }

  function adaptiveThreshold(src, blockSize = 15, C = 8) {
    const w = src.width;
    const h = src.height;
    const gray = new Float32Array(w * h);
    const d = src.data;
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      gray[p] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    }

    // Integral image agar perhitungan jendela lokal sangat cepat
    const iw = w + 1;
    const integral = new Float64Array(iw * (h + 1));
    for (let y = 0; y < h; y++) {
      let rowSum = 0;
      for (let x = 0; x < w; x++) {
        rowSum += gray[y * w + x];
        integral[(y + 1) * iw + (x + 1)] = integral[y * iw + (x + 1)] + rowSum;
      }
    }

    const r = Math.max(1, Math.floor(blockSize / 2));
    const out = createEmpty(w, h);
    const o = out.data;
    for (let y = 0; y < h; y++) {
      const y1 = Math.max(0, y - r);
      const y2 = Math.min(h - 1, y + r);
      for (let x = 0; x < w; x++) {
        const x1 = Math.max(0, x - r);
        const x2 = Math.min(w - 1, x + r);
        const area = (x2 - x1 + 1) * (y2 - y1 + 1);
        const sum =
          integral[(y2 + 1) * iw + (x2 + 1)] -
          integral[y1 * iw + (x2 + 1)] -
          integral[(y2 + 1) * iw + x1] +
          integral[y1 * iw + x1];
        const mean = sum / area;
        const val = gray[y * w + x] >= mean - C ? 255 : 0;
        const idx = (y * w + x) * 4;
        o[idx] = val; o[idx + 1] = val; o[idx + 2] = val; o[idx + 3] = 255;
      }
    }
    return out;
  }

  /* ----------------------------------------------------------
     HISTOGRAM CITRA: Analisis, Stretching, Matching
     ---------------------------------------------------------- */
  function computeHistograms(src) {
    const r = new Uint32Array(256);
    const g = new Uint32Array(256);
    const b = new Uint32Array(256);
    const gray = new Uint32Array(256);
    const d = src.data;
    const total = src.width * src.height;

    let min = 255, max = 0, sum = 0;
    for (let i = 0; i < d.length; i += 4) {
      const rv = d[i], gv = d[i + 1], bv = d[i + 2];
      const y = clamp(Math.round(0.299 * rv + 0.587 * gv + 0.114 * bv));
      r[rv]++; g[gv]++; b[bv]++; gray[y]++;
      if (y < min) min = y;
      if (y > max) max = y;
      sum += y;
    }

    const mean = sum / total;
    let varSum = 0;
    let entropy = 0;
    let medCount = 0;
    let median = 0;
    let medianFound = false;
    const normGray = new Float32Array(256);
    const cdfGray = new Float32Array(256);
    let running = 0;

    for (let i = 0; i < 256; i++) {
      const p = gray[i] / total;
      normGray[i] = p;
      running += p;
      cdfGray[i] = running;
      varSum += p * (i - mean) * (i - mean);
      if (p > 0) entropy -= p * Math.log2(p);
      medCount += gray[i];
      if (!medianFound && medCount >= total / 2) {
        median = i;
        medianFound = true;
      }
    }

    return {
      r, g, b, gray, normGray, cdfGray,
      total, min, max, mean,
      std: Math.sqrt(varSum),
      entropy,
      median
    };
  }

  function histogramStretch(src, clipPercent = 0) {
    const out = createEmpty(src.width, src.height);
    const d = src.data;
    const o = out.data;
    const total = src.width * src.height;

    const bounds = [0, 1, 2].map((ch) => {
      const hist = new Uint32Array(256);
      for (let i = 0; i < d.length; i += 4) hist[d[i + ch]]++;
      const clip = Math.floor((clipPercent / 100) * total);
      let lo = 0, hi = 255, acc = 0;
      for (let v = 0; v < 256; v++) {
        acc += hist[v];
        if (acc >= clip) { lo = v; break; }
      }
      acc = 0;
      for (let v = 255; v >= 0; v--) {
        acc += hist[v];
        if (acc >= clip) { hi = v; break; }
      }
      return { lo, hi: Math.max(lo + 1, hi) };
    });

    for (let i = 0; i < d.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const { lo, hi } = bounds[c];
        o[i + c] = clamp(Math.round(((d[i + c] - lo) / (hi - lo)) * 255));
      }
      o[i + 3] = 255;
    }
    return { image: out, bounds };
  }

  function buildTargetCDF(preset = 'equalized') {
    const cdf = new Float32Array(256);
    const pdf = new Float32Array(256);
    let sum = 0;
    for (let i = 0; i < 256; i++) {
      const x = i / 255;
      let w = 1;
      if (preset === 'highkey') w = Math.pow(x, 1.8) + 0.08;
      else if (preset === 'lowkey') w = Math.pow(1 - x, 1.8) + 0.08;
      else if (preset === 'highcontrast') w = Math.exp(-Math.pow((x - 0.14) / 0.14, 2)) + Math.exp(-Math.pow((x - 0.86) / 0.14, 2)) + 0.05;
      pdf[i] = w;
      sum += w;
    }
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += pdf[i] / sum;
      cdf[i] = acc;
    }
    return cdf;
  }

  function histogramMatch(src, refImage, targetType = 'imageB', colorMode = 'luminance') {
    const out = createEmpty(src.width, src.height);
    const d = src.data;
    const o = out.data;

    const srcH = computeHistograms(src);
    const targetCdf = targetType === 'imageB' ? computeHistograms(refImage).cdfGray : buildTargetCDF(targetType);

    function createLUT(sCdf, tCdf) {
      const lut = new Uint8Array(256);
      let j = 0;
      for (let i = 0; i < 256; i++) {
        while (j < 255 && tCdf[j] < sCdf[i]) j++;
        lut[i] = j;
      }
      return lut;
    }

    if (colorMode === 'luminance') {
      const lut = createLUT(srcH.cdfGray, targetCdf);
      for (let i = 0; i < d.length; i += 4) {
        const y = clamp(Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]));
        const newY = lut[y];
        const ratio = y > 0 ? newY / y : 0;
        if (y === 0) {
          o[i] = newY; o[i + 1] = newY; o[i + 2] = newY;
        } else {
          o[i] = clamp(Math.round(d[i] * ratio));
          o[i + 1] = clamp(Math.round(d[i + 1] * ratio));
          o[i + 2] = clamp(Math.round(d[i + 2] * ratio));
        }
        o[i + 3] = 255;
      }
    } else {
      const refH = targetType === 'imageB' ? computeHistograms(refImage) : null;
      const total = src.width * src.height;
      const channels = ['r', 'g', 'b'];
      const luts = channels.map((ch) => {
        const sCdf = new Float32Array(256);
        let acc = 0;
        for (let i = 0; i < 256; i++) {
          acc += srcH[ch][i] / total;
          sCdf[i] = acc;
        }
        let tCdf = targetCdf;
        if (refH) {
          tCdf = new Float32Array(256);
          let rAcc = 0;
          for (let i = 0; i < 256; i++) {
            rAcc += refH[ch][i] / refH.total;
            tCdf[i] = rAcc;
          }
        }
        return createLUT(sCdf, tCdf);
      });
      for (let i = 0; i < d.length; i += 4) {
        o[i] = luts[0][d[i]];
        o[i + 1] = luts[1][d[i + 1]];
        o[i + 2] = luts[2][d[i + 2]];
        o[i + 3] = 255;
      }
    }

    return { image: out, targetCdf };
  }

  /* ----------------------------------------------------------
     TRANSFORMASI GEOMETRI: Translasi, Rotasi, Scaling, Flipping
     ---------------------------------------------------------- */
  function samplePixel(src, x, y, interp = 'bilinear') {
    const w = src.width;
    const h = src.height;
    const d = src.data;
    if (x < 0 || y < 0 || x > w - 1 || y > h - 1) {
      return [240, 236, 225, 255]; // Latar kertas manga lembut
    }
    if (interp === 'nearest') {
      const ix = clamp(Math.round(x), 0, w - 1);
      const iy = clamp(Math.round(y), 0, h - 1);
      const idx = (iy * w + ix) * 4;
      return [d[idx], d[idx + 1], d[idx + 2], d[idx + 3]];
    }
    const x0 = clamp(Math.floor(x), 0, w - 1);
    const y0 = clamp(Math.floor(y), 0, h - 1);
    const x1 = Math.min(w - 1, x0 + 1);
    const y1 = Math.min(h - 1, y0 + 1);
    const dx = x - x0;
    const dy = y - y0;

    const i00 = (y0 * w + x0) * 4;
    const i10 = (y0 * w + x1) * 4;
    const i01 = (y1 * w + x0) * 4;
    const i11 = (y1 * w + x1) * 4;

    const res = [0, 0, 0, 255];
    for (let c = 0; c < 3; c++) {
      const top = d[i00 + c] * (1 - dx) + d[i10 + c] * dx;
      const bot = d[i01 + c] * (1 - dx) + d[i11 + c] * dx;
      res[c] = clamp(Math.round(top * (1 - dy) + bot * dy));
    }
    return res;
  }

  function translateImage(src, tx = 0, ty = 0) {
    const out = createEmpty(src.width, src.height);
    const o = out.data;
    for (let y = 0; y < src.height; y++) {
      for (let x = 0; x < src.width; x++) {
        const sx = x - tx;
        const sy = y - ty;
        const idx = (y * src.width + x) * 4;
        if (sx >= 0 && sx < src.width && sy >= 0 && sy < src.height) {
          const si = (Math.floor(sy) * src.width + Math.floor(sx)) * 4;
          o[idx] = src.data[si];
          o[idx + 1] = src.data[si + 1];
          o[idx + 2] = src.data[si + 2];
          o[idx + 3] = 255;
        } else {
          o[idx] = 240; o[idx + 1] = 236; o[idx + 2] = 225; o[idx + 3] = 255;
        }
      }
    }
    return out;
  }

  function rotateImage(src, angleDeg = 0, interp = 'bilinear') {
    const rad = (angleDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const w = src.width;
    const h = src.height;
    const cx = w / 2;
    const cy = h / 2;
    const out = createEmpty(w, h);
    const o = out.data;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const sx = cos * dx + sin * dy + cx;
        const sy = -sin * dx + cos * dy + cy;
        const px = sx >= 0 && sx <= w - 1 && sy >= 0 && sy <= h - 1
          ? samplePixel(src, sx, sy, interp)
          : [240, 236, 225, 255];
        const idx = (y * w + x) * 4;
        o[idx] = px[0]; o[idx + 1] = px[1]; o[idx + 2] = px[2]; o[idx + 3] = 255;
      }
    }
    return out;
  }

  function scaleImage(src, sxFactor = 1, syFactor = 1, interp = 'bilinear') {
    const outW = clamp(Math.round(src.width * sxFactor), 32, 960);
    const outH = clamp(Math.round(src.height * syFactor), 32, 720);
    const out = createEmpty(outW, outH);
    const o = out.data;
    const ratioX = src.width / outW;
    const ratioY = src.height / outH;

    for (let y = 0; y < outH; y++) {
      for (let x = 0; x < outW; x++) {
        const px = samplePixel(src, x * ratioX, y * ratioY, interp);
        const idx = (y * outW + x) * 4;
        o[idx] = px[0]; o[idx + 1] = px[1]; o[idx + 2] = px[2]; o[idx + 3] = 255;
      }
    }
    return out;
  }

  function flipImage(src, mode = 'horizontal') {
    const w = src.width;
    const h = src.height;
    const out = createEmpty(w, h);
    const d = src.data;
    const o = out.data;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const nx = (mode === 'horizontal' || mode === 'both') ? (w - 1 - x) : x;
        const ny = (mode === 'vertical' || mode === 'both') ? (h - 1 - y) : y;
        const si = (ny * w + nx) * 4;
        const di = (y * w + x) * 4;
        o[di] = d[si]; o[di + 1] = d[si + 1]; o[di + 2] = d[si + 2]; o[di + 3] = 255;
      }
    }
    return out;
  }

  /* ----------------------------------------------------------
     PERBAIKAN CITRA: Sharpening & Smoothing (Kualitas Visual)
     ---------------------------------------------------------- */
  function buildSmoothKernel(type = 'gaussian', size = 3) {
    const k = [];
    const r = Math.floor(size / 2);
    let sum = 0;
    if (type === 'mean') {
      for (let y = 0; y < size; y++) {
        const row = [];
        for (let x = 0; x < size; x++) {
          row.push(1);
          sum += 1;
        }
        k.push(row);
      }
    } else {
      const sigma = size === 3 ? 1.0 : size === 5 ? 1.4 : 1.9;
      for (let y = -r; y <= r; y++) {
        const row = [];
        for (let x = -r; x <= r; x++) {
          const val = Math.exp(-(x * x + y * y) / (2 * sigma * sigma));
          row.push(val);
          sum += val;
        }
        k.push(row);
      }
    }
    return { kernel: k.map((row) => row.map((v) => v / sum)), raw: k, divisor: sum };
  }

  function buildSharpenKernel(variant = 'lap4', strength = 1.0) {
    if (variant === 'lap8') {
      const s = Number(strength.toFixed(2));
      const c = Number((1 + 8 * s).toFixed(2));
      return {
        kernel: [
          [-s, -s, -s],
          [-s, c, -s],
          [-s, -s, -s]
        ],
        divisor: 1
      };
    }
    const s = Number(strength.toFixed(2));
    const c = Number((1 + 4 * s).toFixed(2));
    return {
      kernel: [
        [0, -s, 0],
        [-s, c, -s],
        [0, -s, 0]
      ],
      divisor: 1
    };
  }

  function convolve(src, kernel) {
    const w = src.width;
    const h = src.height;
    const kSize = kernel.length;
    const r = Math.floor(kSize / 2);
    const out = createEmpty(w, h);
    const d = src.data;
    const o = out.data;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let rr = 0, gg = 0, bb = 0;
        for (let ky = -r; ky <= r; ky++) {
          const sy = clamp(y + ky, 0, h - 1);
          for (let kx = -r; kx <= r; kx++) {
            const sx = clamp(x + kx, 0, w - 1);
            const wt = kernel[ky + r][kx + r];
            const si = (sy * w + sx) * 4;
            rr += d[si] * wt;
            gg += d[si + 1] * wt;
            bb += d[si + 2] * wt;
          }
        }
        const di = (y * w + x) * 4;
        o[di] = clamp(Math.round(rr));
        o[di + 1] = clamp(Math.round(gg));
        o[di + 2] = clamp(Math.round(bb));
        o[di + 3] = 255;
      }
    }
    return out;
  }

  function computeSharpness(src) {
    // Variansi Laplacian grayscale sebagai indikator kuantitatif ketajaman citra
    const w = src.width;
    const h = src.height;
    const d = src.data;
    const gray = new Float32Array(w * h);
    for (let i = 0, p = 0; i < d.length; i += 4, p++) {
      gray[p] = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    }
    let sum = 0;
    let sumSq = 0;
    let count = 0;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        const idx = y * w + x;
        const lap = -4 * gray[idx] + gray[idx - 1] + gray[idx + 1] + gray[idx - w] + gray[idx + w];
        sum += lap;
        sumSq += lap * lap;
        count++;
      }
    }
    const mean = sum / count;
    return Math.max(0, sumSq / count - mean * mean);
  }

  /* ----------------------------------------------------------
     METRIK KUALITAS: MSE, PSNR, MAE
     ---------------------------------------------------------- */
  function compareMetrics(ref, test) {
    if (ref.width !== test.width || ref.height !== test.height) {
      return { mse: null, psnr: null, mae: null };
    }
    const d1 = ref.data;
    const d2 = test.data;
    let sqErr = 0;
    let absErr = 0;
    const n = ref.width * ref.height * 3;
    for (let i = 0; i < d1.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const diff = d1[i + c] - d2[i + c];
        sqErr += diff * diff;
        absErr += Math.abs(diff);
      }
    }
    const mse = sqErr / n;
    const mae = absErr / n;
    const psnr = mse === 0 ? Infinity : 10 * Math.log10((255 * 255) / mse);
    return { mse, psnr, mae };
  }

  /* ----------------------------------------------------------
     PEMAMPATAN CITRA: Quantization (Lossy) & RLE (Lossless)
     ---------------------------------------------------------- */
  function quantizeImage(src, levels = 8, mode = 'rgb') {
    const out = createEmpty(src.width, src.height);
    const d = src.data;
    const o = out.data;
    const L = clamp(levels, 2, 256);
    const step = 256 / L;
    const bitsPerChannel = Math.log2(L);
    const channels = mode === 'gray' ? 1 : 3;
    const totalPixels = src.width * src.height;

    const palette = [];
    for (let i = 0; i < L; i++) {
      palette.push(clamp(Math.round((i + 0.5) * step)));
    }

    for (let i = 0; i < d.length; i += 4) {
      if (mode === 'gray') {
        const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const q = palette[Math.min(L - 1, Math.floor(y / step))];
        o[i] = q; o[i + 1] = q; o[i + 2] = q;
      } else {
        o[i] = palette[Math.min(L - 1, Math.floor(d[i] / step))];
        o[i + 1] = palette[Math.min(L - 1, Math.floor(d[i + 1] / step))];
        o[i + 2] = palette[Math.min(L - 1, Math.floor(d[i + 2] / step))];
      }
      o[i + 3] = 255;
    }

    const refImage = mode === 'gray' ? toGrayscale(src, 'luminosity') : src;
    const metrics = compareMetrics(refImage, out);
    const rawBytes = totalPixels * channels;
    const compressedBytes = Math.ceil((totalPixels * channels * bitsPerChannel) / 8);
    const ratio = rawBytes / Math.max(1, compressedBytes);
    const savingPct = ((rawBytes - compressedBytes) / rawBytes) * 100;

    return {
      image: out,
      refImage,
      levels: L,
      step,
      bitsPerChannel,
      bpp: bitsPerChannel * channels,
      palette,
      rawBytes,
      compressedBytes,
      ratio,
      savingPct,
      mse: metrics.mse,
      psnr: metrics.psnr,
      mae: metrics.mae
    };
  }

  function rleEncodeChannel(values) {
    // Format pasangan (nilai 1 byte, panjang run 1 byte maks 255) = 2 byte per run
    const runs = [];
    if (values.length === 0) return runs;
    let curVal = values[0];
    let curLen = 1;
    for (let i = 1; i < values.length; i++) {
      const v = values[i];
      if (v === curVal && curLen < 255) {
        curLen++;
      } else {
        runs.push([curVal, curLen]);
        curVal = v;
        curLen = 1;
      }
    }
    runs.push([curVal, curLen]);
    return runs;
  }

  function rleDecodeChannel(runs, length) {
    const out = new Uint8Array(length);
    let pos = 0;
    for (let i = 0; i < runs.length; i++) {
      const val = runs[i][0];
      const len = runs[i][1];
      for (let k = 0; k < len && pos < length; k++) {
        out[pos++] = val;
      }
    }
    return out;
  }

  function rleCompress(src, mode = 'gray', preThreshold = false, threshold = 128) {
    const w = src.width;
    const h = src.height;
    const totalPixels = w * h;
    const baseImg = preThreshold ? toBinary(src, threshold) : (mode === 'gray' ? toGrayscale(src, 'luminosity') : cloneImageData(src));
    const d = baseImg.data;

    let rawBytes = 0;
    let compressedBytes = 0;
    let totalRuns = 0;
    let sampleRuns = [];
    const out = createEmpty(w, h);
    const o = out.data;

    if (mode === 'gray' || preThreshold) {
      const stream = new Uint8Array(totalPixels);
      for (let p = 0, i = 0; p < totalPixels; p++, i += 4) stream[p] = d[i];
      const runs = rleEncodeChannel(stream);
      const decoded = rleDecodeChannel(runs, totalPixels);

      for (let p = 0, i = 0; p < totalPixels; p++, i += 4) {
        const v = decoded[p];
        o[i] = v; o[i + 1] = v; o[i + 2] = v; o[i + 3] = 255;
      }
      rawBytes = totalPixels;
      totalRuns = runs.length;
      compressedBytes = totalRuns * 2;
      sampleRuns = runs.slice(0, 36);
    } else {
      rawBytes = totalPixels * 3;
      const decodedChannels = [];
      for (let c = 0; c < 3; c++) {
        const stream = new Uint8Array(totalPixels);
        for (let p = 0, i = 0; p < totalPixels; p++, i += 4) stream[p] = d[i + c];
        const runs = rleEncodeChannel(stream);
        totalRuns += runs.length;
        if (c === 0) sampleRuns = runs.slice(0, 36);
        decodedChannels.push(rleDecodeChannel(runs, totalPixels));
      }
      compressedBytes = totalRuns * 2;
      for (let p = 0, i = 0; p < totalPixels; p++, i += 4) {
        o[i] = decodedChannels[0][p];
        o[i + 1] = decodedChannels[1][p];
        o[i + 2] = decodedChannels[2][p];
        o[i + 3] = 255;
      }
    }

    const metrics = compareMetrics(baseImg, out);
    const ratio = rawBytes / Math.max(1, compressedBytes);
    const savingPct = ((rawBytes - compressedBytes) / rawBytes) * 100;
    const avgRunLen = totalRuns > 0 ? (rawBytes / totalRuns) : 0;

    return {
      image: out,
      refImage: baseImg,
      mode: preThreshold ? 'binary' : mode,
      rawBytes,
      compressedBytes,
      totalRuns,
      avgRunLen,
      ratio,
      savingPct,
      bpp: (compressedBytes * 8) / totalPixels,
      sampleRuns,
      mse: metrics.mse,
      psnr: metrics.psnr,
      mae: metrics.mae
    };
  }

  window.KomaAlgo = {
    clamp,
    cloneImageData,
    resizeNearest,
    rgbToHsvPixel,
    rgbToYcbcrPixel,
    toGrayscale,
    computeOtsuThreshold,
    toBinary,
    toHSV,
    toYCbCr,
    arithmeticOp,
    logicOp,
    intensityOp,
    adaptiveThreshold,
    computeHistograms,
    histogramStretch,
    buildTargetCDF,
    histogramMatch,
    translateImage,
    rotateImage,
    scaleImage,
    flipImage,
    buildSmoothKernel,
    buildSharpenKernel,
    convolve,
    computeSharpness,
    compareMetrics,
    quantizeImage,
    rleCompress
  };
})();
