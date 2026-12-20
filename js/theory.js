/* ============================================================
   KOMA PCD — Bank Teori, Rumus & Analisis Dinamis
   Mendukung penjelasan teori, metode, dan analisis hasil
   ============================================================ */
(function () {
  const THEORY_DB = {
    'color:grayscale': {
      title: 'Konversi RGB ke Grayscale',
      summary: 'Menggabungkan tiga kanal warna (Red, Green, Blue) menjadi satu nilai intensitas keabuan (0–255). Metode Luminosity memberikan bobot lebih besar pada kanal hijau karena mata manusia paling peka terhadap panjang gelombang hijau.',
      formula: 'Luminosity : Y = 0.299·R + 0.587·G + 0.114·B\nAverage    : Y = (R + G + B) / 3\nLightness  : Y = (max(R,G,B) + min(R,G,B)) / 2',
      steps: [
        'Baca komponen (R, G, B) setiap piksel pada citra masukan.',
        'Hitung nilai keabuan Y menggunakan metode pembobotan yang dipilih.',
        'Bulatkan dan batasi (clamp) Y ke rentang [0, 255].',
        'Salin nilai Y ke ketiga kanal keluaran (Y, Y, Y) agar tampil sebagai citra keabuan.'
      ]
    },
    'color:binary': {
      title: 'Konversi RGB ke Biner (Thresholding)',
      summary: 'Mengubah citra menjadi dua tingkat intensitas saja: hitam (0) dan putih (255) berdasarkan nilai ambang (threshold T). Metode Otsu mencari nilai T optimal secara otomatis dengan memaksimalkan variansi antar-kelas.',
      formula: 'Y = 0.299·R + 0.587·G + 0.114·B\nB(x,y) = 255 jika Y ≥ T, selain itu 0\nOtsu   : max σ²_B(T) = w_B·w_F·(μ_B − μ_F)²',
      steps: [
        'Konversi citra RGB menjadi citra intensitas grayscale.',
        'Tentukan nilai ambang T secara manual atau otomatis (Otsu).',
        'Bandingkan setiap piksel Y terhadap T: di atas/sama dengan T menjadi putih (255), di bawah T menjadi hitam (0).',
        'Jika opsi inversi aktif, balik nilai biner (255 − B).'
      ]
    },
    'color:hsv': {
      title: 'Konversi RGB ke HSV',
      summary: 'Ruang warna HSV (Hue, Saturation, Value) memisahkan informasi warna murni (H) dari kepekatan (S) dan kecerahan (V), sehingga lebih dekat dengan persepsi visual manusia dibanding RGB.',
      formula: 'r,g,b = R,G,B / 255 ;  Cmax = max(r,g,b) ;  Δ = Cmax − Cmin\nH = sudut warna (0°–360°) ;  S = Δ / Cmax ;  V = Cmax',
      steps: [
        'Normalisasi kanal R, G, B dari [0, 255] ke [0, 1].',
        'Hitung nilai maksimum (Cmax), minimum (Cmin), dan selisih (Δ).',
        'Tentukan sudut Hue berdasarkan kanal dominan, lalu hitung Saturation dan Value.',
        'Petakan kembali H, S, V ke rentang 8-bit [0, 255] untuk visualisasi komposit atau per kanal.'
      ]
    },
    'color:ycbcr': {
      title: 'Konversi RGB ke YCbCr',
      summary: 'Ruang warna YCbCr memisahkan komponen pencahayaan/luma (Y) dari komponen selisih warna/kroma biru (Cb) dan merah (Cr). Banyak dipakai dalam standar televisi digital dan kompresi citra JPEG.',
      formula: 'Y  =  0.299·R + 0.587·G + 0.114·B\nCb = 128 − 0.1687·R − 0.3313·G + 0.5·B\nCr = 128 + 0.5·R − 0.4187·G − 0.0813·B',
      steps: [
        'Baca setiap piksel RGB asli.',
        'Hitung luminansi Y sebagai kombinasi linear RGB.',
        'Hitung krominansi Cb dan Cr dengan offset 128 agar bernilai positif [0, 255].',
        'Tampilkan gabungan YCbCr atau pisahkan kanal Y, Cb, dan Cr untuk analisis.'
      ]
    },
    'pixel:arithmetic': {
      title: 'Operasi Aritmetika Citra',
      summary: 'Operasi titik yang menggabungkan nilai intensitas piksel pada posisi yang sama antara Citra A dan Citra B (atau suatu konstanta skalar). Setiap hasil dibatasi pada rentang [0, 255] agar tidak terjadi overflow.',
      formula: 'Penjumlahan : g = (1−α)·A + α·B   atau   clamp(A + k)\nPengurangan : g = |A − B|          atau   clamp(A − k)\nPerkalian   : g = (A · B) / 255    atau   clamp(A · k)\nPembagian   : g = (A / max(1,B))·255',
      steps: [
        'Samakan dimensi Citra B terhadap Citra A bila menggunakan dua citra.',
        'Terapkan operasi aritmetika pada tiap kanal R, G, dan B secara independen.',
        'Terapkan pembatasan nilai (clipping) ke rentang byte [0, 255].'
      ]
    },
    'pixel:logic': {
      title: 'Operasi Logika Citra',
      summary: 'Operasi boolean (AND, OR, NOT, XOR) antar piksel yang umum dipakai untuk masking area objek, penggabungan citra biner, dan deteksi perubahan region antara dua citra.',
      formula: 'AND : A ∧ B   (menjaga area yang aktif di keduanya)\nOR  : A ∨ B   (menggabungkan area aktif)\nNOT : ¬A      (membalik bit / negasi citra)\nXOR : A ⊕ B   (menyoroti perbedaan A dan B)',
      steps: [
        'Pada mode Biner, kedua citra di-threshold terlebih dahulu menjadi 0 atau 1.',
        'Pada mode Bitwise 8-bit, operasi dilakukan langsung pada setiap bit kanal RGB.',
        'Tulis hasil logika kembali sebagai intensitas piksel [0, 255].'
      ]
    },
    'pixel:intensity': {
      title: 'Operasi Intensitas (Brightness, Contrast, Negative)',
      summary: 'Transformasi titik langsung untuk menggeser kecerahan (brightness), meregangkan/memampatkan rentang kontras di sekitar titik tengah 128, serta membalik intensitas piksel menjadi citra negatif.',
      formula: 'g = clamp( (f − 128) · c + 128 + b )\nImage Negative : g = 255 − f',
      steps: [
        'Kurangi piksel input dengan 128 agar penyesuaian kontras berpusat di nada tengah.',
        'Kalikan dengan faktor kontras c, tambahkan kembali 128, lalu geser sebesar b (brightness).',
        'Clamp hasil ke [0, 255]; jika mode Negative aktif, hitung 255 − g.'
      ]
    },
    'pixel:threshold': {
      title: 'Operasi Ambang (Global & Adaptive Thresholding)',
      summary: 'Global Thresholding memakai satu nilai ambang T yang sama untuk seluruh citra. Adaptive Thresholding menghitung ambang lokal berdasarkan rata-rata lingkungan (block size) di sekitar tiap piksel sehingga lebih tangguh terhadap pencahayaan tidak merata.',
      formula: 'Global   : g(x,y) = 255 jika Y ≥ T, else 0\nAdaptive : T_lokal(x,y) = μ(block_size) − C\n           g(x,y) = 255 jika Y ≥ T_lokal, else 0',
      steps: [
        'Konversi citra ke grayscale.',
        'Pada Global, gunakan ambang manual atau Otsu otomatis.',
        'Pada Adaptive, bangun Integral Image untuk menghitung rata-rata lokal tiap jendela n×n secara cepat, lalu kurangi konstanta C.'
      ]
    },
    'hist:analysis': {
      title: 'Analisis Histogram Citra',
      summary: 'Histogram menunjukkan distribusi frekuensi nilai intensitas piksel (0–255). Histogram normalisasi (PDF) membagi tiap frekuensi dengan jumlah total piksel sehingga mencerminkan peluang kemunculan intensitas tersebut.',
      formula: 'H(k) = n_k   (jumlah piksel berintensitas k)\nPDF(k) = n_k / N   (normalisasi, Σ PDF = 1)\nCDF(k) = Σ_{i=0..k} PDF(i) ;  Entropi = −Σ p·log₂(p)',
      steps: [
        'Hitung frekuensi setiap nilai intensitas 0–255 untuk kanal Grayscale dan R, G, B.',
        'Normalisasi frekuensi dengan membagi total piksel (lebar × tinggi).',
        'Hitung statistik rata-rata (mean), simpangan baku (std), median, dan entropi Shannon.'
      ]
    },
    'hist:stretch': {
      title: 'Histogram Stretching (Contrast Stretching)',
      summary: 'Memperlebar rentang dinamis intensitas citra yang sempit (misalnya citra berkabut atau pudar) agar memanfaatkan seluruh rentang penuh [0, 255] secara linear.',
      formula: 'g(x,y) = clamp( ((f(x,y) − f_min) / (f_max − f_min)) · 255 )',
      steps: [
        'Cari batas bawah (f_min) dan batas atas (f_max) tiap kanal RGB (opsional dengan persentil clip agar tahan outlier).',
        'Petakan rentang [f_min, f_max] secara linear ke [0, 255].',
        'Bandingkan bentuk histogram sebelum dan sesudah peregangan.'
      ]
    },
    'hist:match': {
      title: 'Histogram Matching (Specification)',
      summary: 'Memetakan distribusi kumulatif (CDF) citra masukan agar menyerupai distribusi CDF citra referensi atau kurva target tertentu (Equalized, High-Key, Low-Key, High-Contrast).',
      formula: 's_k = CDF_input(r_k) ;   z_k = CDF_target(v_k)\nPemetaan LUT(r_k) = arg min_v | CDF_target(v) − CDF_input(r_k) |',
      steps: [
        'Hitung PDF dan CDF citra input (Citra A).',
        'Hitung PDF dan CDF target dari Citra B/Referensi atau distribusi preset.',
        'Buat Lookup Table (LUT) yang memasangkan setiap intensitas input ke intensitas target terdekat.',
        'Terapkan LUT ke seluruh piksel (mode Luminance menjaga keseimbangan rona warna asli).'
      ]
    },
    'geom:translate': {
      title: 'Transformasi Geometri — Translasi',
      summary: 'Menggeser posisi seluruh piksel citra sepanjang sumbu horizontal (tx) dan vertikal (ty) tanpa mengubah ukuran maupun orientasi objek.',
      formula: 'x′ = x + t_x ,   y′ = y + t_y\nPemetaan balik: x = x′ − t_x ,   y = y′ − t_y',
      steps: [
        'Iterasi setiap koordinat tujuan (x′, y′) pada kanvas keluaran.',
        'Hitung koordinat sumber (x, y) dengan pemetaan balik.',
        'Ambil piksel sumber jika masih berada di dalam batas citra; area kosong diisi warna latar kertas.'
      ]
    },
    'geom:rotate': {
      title: 'Transformasi Geometri — Rotasi',
      summary: 'Memutar citra sebesar sudut θ terhadap titik pusat kanvas. Pemetaan balik (inverse mapping) mencegah munculnya lubang piksel kosong pada hasil rotasi.',
      formula: 'dx = x′ − c_x ,  dy = y′ − c_y\nx =  cos(θ)·dx + sin(θ)·dy + c_x\ny = −sin(θ)·dx + cos(θ)·dy + c_y',
      steps: [
        'Ubah sudut rotasi dari derajat ke radian.',
        'Untuk tiap piksel output, hitung koordinat asal menggunakan matriks rotasi invers.',
        'Interpolasi warna piksel menggunakan Nearest Neighbor atau Bilinear.'
      ]
    },
    'geom:scale': {
      title: 'Transformasi Geometri — Scaling',
      summary: 'Mengubah resolusi dimensi citra dengan faktor skala horizontal (Sx) dan vertikal (Sy). Interpolasi Bilinear menghasilkan tepi lebih halus dibandingkan Nearest Neighbor.',
      formula: 'W′ = round(W · S_x) ,   H′ = round(H · S_y)\nPemetaan balik: x = x′ · (W / W′) ,   y = y′ · (H / H′)',
      steps: [
        'Hitung lebar dan tinggi kanvas keluaran sesuai faktor skala.',
        'Proyeksikan tiap koordinat keluaran kembali ke koordinat citra asli.',
        'Tentukan warna piksel keluaran dengan metode interpolasi yang dipilih.'
      ]
    },
    'geom:flip': {
      title: 'Transformasi Geometri — Flipping',
      summary: 'Mencerminkan citra secara horizontal (sumbu vertikal), vertikal (sumbu horizontal), atau keduanya sekaligus (setara rotasi 180°).',
      formula: 'Horizontal : x′ = (W − 1) − x\nVertikal   : y′ = (H − 1) − y',
      steps: [
        'Tentukan sumbu pencerminan yang dipilih.',
        'Salin tiap piksel sumber ke posisi cerminnya di kanvas keluaran.'
      ]
    },
    'enhance:sharpen': {
      title: 'Perbaikan Kualitas Visual — Sharpening',
      summary: 'Penajaman (Sharpening) memperkuat komponen frekuensi tinggi seperti tepi objek dan garis halus menggunakan konvolusi kernel Laplacian. Nilai kekuatan (α) mengontrol seberapa agresif detail tepi dipertegas.',
      formula: 'Kernel 4-tetangga: [ 0, −α, 0 ; −α, 1+4α, −α ; 0, −α, 0 ]\nKernel 8-tetangga: [−α, −α, −α ; −α, 1+8α, −α ; −α, −α, −α]',
      steps: [
        'Bentuk matriks kernel penajaman 3×3 berdasarkan varian dan kekuatan α.',
        'Geser kernel ke seluruh piksel citra (edge clamping di tepi batas).',
        'Jumlahkan hasil perkalian bobot kernel dengan piksel tetangga, lalu clamp ke [0, 255].',
        'Ukur perubahan ketajaman memakai Variansi Laplacian serta deviasi MSE/PSNR.'
      ]
    },
    'enhance:smooth': {
      title: 'Perbaikan Kualitas Visual — Smoothing',
      summary: 'Penghalusan (Smoothing) menekan derau (noise) dan variasi tajam frekuensi tinggi dengan merata-ratakan piksel tetangga. Gaussian Filter memberi bobot lebih besar di pusat sehingga detail tepi lebih terjaga dibanding Mean/Box Filter.',
      formula: 'Mean (Box) : G(x,y) = (1 / k²) · Σ f(x+i, y+j)\nGaussian   : W(i,j) = exp(−(i² + j²) / (2σ²))  (dinormalisasi)',
      steps: [
        'Bangun kernel perata-rataan Mean atau Gaussian berukuran 3×3, 5×5, atau 7×7.',
        'Normalisasi total bobot kernel agar berjumlah 1 (kecerahan citra tetap terjaga).',
        'Lakukan konvolusi spasial 2D pada tiap kanal RGB.',
        'Amati penurunan Variansi Laplacian (lebih halus) dan kenaikan kenyamanan visual pada area berderau.'
      ]
    },
    'enhance:compare': {
      title: 'Perbandingan: Sharpening vs Smoothing',
      summary: 'Kedua metode perbaikan kualitas visual bekerja pada arah frekuensi spasial yang berlawanan: Sharpening mempertegas transisi tepi (high-pass), sedangkan Smoothing meredam derau dan melunakkan tepi (low-pass).',
      formula: 'MSE  = (1 / 3WH) · Σ (I_asli − I_hasil)²\nPSNR = 10 · log₁₀( 255² / MSE )   [dB]\nKetajaman = Var( Laplacian(Gray) )',
      steps: [
        'Jalankan kedua proses (Sharpening dan Smoothing) pada citra sumber yang sama.',
        'Bandingkan tampilan visual tiga panel secara langsung: Asli, Sharpening, dan Smoothing.',
        'Evaluasi trade-off antara ketajaman (Variansi Laplacian), penyimpangan piksel (MSE/MAE), dan fidelitas (PSNR).'
      ]
    },
    'compress:quantization': {
      title: 'Pemampatan Citra — Quantization (Lossy)',
      summary: 'Kuantisasi seragam mengurangi jumlah tingkat intensitas (dari 256 level/8-bit menjadi L level) sehingga kebutuhan bit per piksel turun drastis. Metode ini bersifat lossy: informasi detail halus hilang dan menimbulkan efek banding pada gradien.',
      formula: 'Δ = 256 / L  (lebar interval kuantisasi)\nq(v) = round( (floor(v / Δ) + 0.5) · Δ )\nbpp = log₂(L) × jumlah kanal',
      steps: [
        'Tentukan jumlah level L (mis. 2, 4, 8, 16, 32, 64) dan mode kanal (RGB / Grayscale).',
        'Hitung lebar interval kuantisasi Δ = 256 / L.',
        'Petakan setiap nilai piksel ke titik tengah interval terdekat (rugi informasi permanen).',
        'Bandingkan penghematan byte dengan penurunan kualitas MSE & PSNR.'
      ]
    },
    'compress:rle': {
      title: 'Pemampatan Citra — Run-Length Encoding (Lossless)',
      summary: 'RLE menggantikan urutan piksel bernilai sama yang berurutan menjadi pasangan (nilai, jumlah_kemunculan). Bersifat lossless sempurna (MSE = 0, PSNR = ∞), tetapi efektivitas rasio kompresinya sangat bergantung pada kehomogenan citra.',
      formula: 'Encoding : [v, v, v, v, w, w] → [(v, 4), (w, 2)]\nUkuran   : jumlah_run × 2 byte (nilai 1B + panjang 1B)\nRasio    : ukuran_asli / ukuran_terkompresi',
      steps: [
        'Ubah citra ke aliran 1D berurutan (per kanal atau grayscale/biner).',
        'Hitung panjang kemunculan nilai yang sama berturut-turut (maksimal 255 per token 1 byte).',
        'Lakukan proses decoding kembali untuk membuktikan rekonstruksi 100% identik (lossless).'
      ]
    },
    'compress:compare': {
      title: 'Perbandingan: Quantization (Lossy) vs RLE (Lossless)',
      summary: 'Perbandingan langsung paradigma kompresi Lossy dan Lossless. Quantization selalu menghasilkan ukuran data lebih kecil secara deterministik dengan kompromi distorsi warna, sedangkan RLE menjaga keutuhan data 100% namun ukuran hasilnya bisa lebih besar pada citra yang penuh variasi/noise.',
      formula: 'Rasio Kompresi (CR) = Byte_Asli / Byte_Hasil\nPenghematan (%)     = (1 − Byte_Hasil / Byte_Asli) × 100%\nLossless Verified   ⇔ MSE = 0  dan  PSNR = ∞',
      steps: [
        'Proses citra yang sama menggunakan Quantization dan Run-Length Encoding.',
        'Bandingkan rasio kompresi, estimasi ukuran byte, bit-per-pixel (bpp), serta kualitas MSE & PSNR.',
        'Coba ganti sampel antara "Bentuk Solid" (area datar besar) dan "Uji Tekstur" (berderau) untuk melihat perbedaan drastis performa RLE!'
      ]
    }
  };

  function buildDynamicAnalysis(moduleKey, ctx) {
    const items = [];
    if (moduleKey === 'color:grayscale' && ctx.histOut) {
      items.push({
        type: 'info',
        text: `Rentang intensitas keabuan hasil berada pada <b>${ctx.histOut.min}–${ctx.histOut.max}</b> dengan rata-rata <b>${ctx.histOut.mean.toFixed(1)}</b> dan simpangan baku <b>${ctx.histOut.std.toFixed(1)}</b>.`
      });
      items.push({
        type: 'good',
        text: `Metode <b>${ctx.params.grayMethod}</b> mengubah 3 kanal RGB (24-bit) menjadi 1 kanal intensitas ekivalen (8-bit).`
      });
    } else if (moduleKey === 'color:binary') {
      const whitePct = ctx.whitePct != null ? ctx.whitePct.toFixed(1) : '0.0';
      items.push({
        type: 'info',
        text: `Dengan threshold <b>T = ${ctx.usedThreshold}</b> (${ctx.params.binAuto ? 'Otsu otomatis' : 'manual'}), sekitar <b>${whitePct}%</b> piksel menjadi putih (255) dan <b>${(100 - whitePct).toFixed(1)}%</b> hitam (0).`
      });
    } else if (moduleKey === 'color:hsv' && ctx.hsvStats) {
      items.push({
        type: 'info',
        text: `Rata-rata komponen: Hue <b>${ctx.hsvStats.avgH.toFixed(1)}°</b>, Saturation <b>${ctx.hsvStats.avgS.toFixed(1)}%</b>, dan Value <b>${ctx.hsvStats.avgV.toFixed(1)}%</b>.`
      });
    } else if (moduleKey === 'color:ycbcr' && ctx.ycbcrStats) {
      items.push({
        type: 'info',
        text: `Rata-rata komponen: Y (Luma) <b>${ctx.ycbcrStats.avgY.toFixed(1)}</b>, Cb <b>${ctx.ycbcrStats.avgCb.toFixed(1)}</b>, Cr <b>${ctx.ycbcrStats.avgCr.toFixed(1)}</b>. Kanal Y menyimpan detail struktur paling dominan.`
      });
    } else if (moduleKey === 'hist:analysis' && ctx.histIn) {
      const dynamicRange = ctx.histIn.max - ctx.histIn.min;
      items.push({
        type: dynamicRange < 150 ? 'warn' : 'good',
        text: `Rentang dinamis citra saat ini adalah <b>${dynamicRange}</b> (${ctx.histIn.min}–${ctx.histIn.max}). ${dynamicRange < 150 ? 'Kontras tergolong sempit — sangat cocok diuji dengan Histogram Stretching.' : 'Distribusi nada cukup lebar.'}`
      });
      items.push({
        type: 'info',
        text: `Entropi Shannon terukur <b>${ctx.histIn.entropy.toFixed(2)} bit/piksel</b> (maksimum teoritis 8.00 bit untuk 256 level keabuan).`
      });
    } else if ((moduleKey === 'hist:stretch' || moduleKey === 'hist:match') && ctx.histIn && ctx.histOut) {
      const rangeBefore = ctx.histIn.max - ctx.histIn.min;
      const rangeAfter = ctx.histOut.max - ctx.histOut.min;
      items.push({
        type: 'good',
        text: `Rentang dinamis berubah dari <b>${rangeBefore}</b> menjadi <b>${rangeAfter}</b>. Simpangan baku (indikator kontras) bergerak dari <b>${ctx.histIn.std.toFixed(1)}</b> → <b>${ctx.histOut.std.toFixed(1)}</b>.`
      });
    } else if (moduleKey === 'enhance:sharpen' && ctx.sharpStats) {
      const delta = ((ctx.sharpStats.out - ctx.sharpStats.in) / Math.max(1, ctx.sharpStats.in)) * 100;
      items.push({
        type: 'good',
        text: `Skor ketajaman (Variansi Laplacian) meningkat dari <b>${ctx.sharpStats.in.toFixed(0)}</b> menjadi <b>${ctx.sharpStats.out.toFixed(0)}</b> (<b>${delta >= 0 ? '+' : ''}${delta.toFixed(1)}%</b>).`
      });
      items.push({
        type: ctx.metrics.psnr < 22 ? 'warn' : 'info',
        text: `MSE = <b>${ctx.metrics.mse.toFixed(2)}</b>, PSNR = <b>${ctx.metrics.psnr.toFixed(2)} dB</b>. Kekuatan α terlalu tinggi akan memperbesar noise halus dan menimbulkan efek halo di tepi kontras tinggi.`
      });
    } else if (moduleKey === 'enhance:smooth' && ctx.sharpStats) {
      const delta = ((ctx.sharpStats.out - ctx.sharpStats.in) / Math.max(1, ctx.sharpStats.in)) * 100;
      items.push({
        type: 'info',
        text: `Skor ketajaman (Variansi Laplacian) turun dari <b>${ctx.sharpStats.in.toFixed(0)}</b> menjadi <b>${ctx.sharpStats.out.toFixed(0)}</b> (<b>${delta.toFixed(1)}%</b>), menandakan variasi tajam & noise berhasil diredam.`
      });
      items.push({
        type: 'good',
        text: `Kernel <b>${ctx.params.smoothType.toUpperCase()} ${ctx.params.smoothSize}×${ctx.params.smoothSize}</b> menghasilkan PSNR <b>${ctx.metrics.psnr.toFixed(2)} dB</b> terhadap citra asli.`
      });
    } else if (moduleKey === 'enhance:compare' && ctx.cmpEnhance) {
      const { sIn, sharp, smooth } = ctx.cmpEnhance;
      items.push({
        type: 'good',
        text: `<b>Sharpening</b> menaikkan ketajaman dari <b>${sIn.toFixed(0)}</b> → <b>${sharp.sharpness.toFixed(0)}</b> (MSE <b>${sharp.metrics.mse.toFixed(1)}</b>, PSNR <b>${sharp.metrics.psnr.toFixed(2)} dB</b>).`
      });
      items.push({
        type: 'info',
        text: `<b>Smoothing</b> menurunkan ketajaman dari <b>${sIn.toFixed(0)}</b> → <b>${smooth.sharpness.toFixed(0)}</b> (MSE <b>${smooth.metrics.mse.toFixed(1)}</b>, PSNR <b>${smooth.metrics.psnr.toFixed(2)} dB</b>).`
      });
      items.push({
        type: 'warn',
        text: 'Kesimpulan: pilih <b>Sharpening</b> untuk memperjelas tepi/teks pada citra kabur, dan pilih <b>Smoothing</b> untuk membersihkan noise pada area datar sebelum segmentasi.'
      });
    } else if (moduleKey === 'compress:quantization' && ctx.quant) {
      const q = ctx.quant;
      items.push({
        type: q.psnr < 28 ? 'warn' : 'good',
        text: `Pada <b>${q.levels} level</b> (step Δ = <b>${q.step.toFixed(1)}</b>), ukuran terestimasi turun dari <b>${formatBytes(q.rawBytes)}</b> → <b>${formatBytes(q.compressedBytes)}</b> (hemat <b>${q.savingPct.toFixed(1)}%</b>, rasio <b>${q.ratio.toFixed(2)}:1</b>).`
      });
      items.push({
        type: 'info',
        text: `Karena bersifat <b>Lossy</b>, terjadi error MSE = <b>${q.mse.toFixed(2)}</b> dan PSNR = <b>${q.psnr === Infinity ? '∞' : q.psnr.toFixed(2)} dB</b>. Level rendah (&le;4) memperlihatkan banding jelas pada gradien.`
      });
    } else if (moduleKey === 'compress:rle' && ctx.rle) {
      const r = ctx.rle;
      const expanded = r.compressedBytes > r.rawBytes;
      items.push({
        type: expanded ? 'warn' : 'good',
        text: expanded
          ? `Terjadi <b>ekspansi data (${r.savingPct.toFixed(1)}%)</b>! Jumlah run <b>${r.totalRuns.toLocaleString('id-ID')}</b> terlalu banyak (rata-rata run hanya <b>${r.avgRunLen.toFixed(2)}</b> piksel) karena citra kaya tekstur/noise.`
          : `Kompresi berhasil! Ukuran turun dari <b>${formatBytes(r.rawBytes)}</b> → <b>${formatBytes(r.compressedBytes)}</b> (hemat <b>${r.savingPct.toFixed(1)}%</b>, rasio <b>${r.ratio.toFixed(2)}:1</b>, rata-rata run <b>${r.avgRunLen.toFixed(2)}</b> piksel).`
      });
      items.push({
        type: 'good',
        text: `Verifikasi <b>Lossless</b>: MSE = <b>${r.mse.toFixed(4)}</b>, PSNR = <b>${r.psnr === Infinity ? '∞ (Identik)' : r.psnr.toFixed(2) + ' dB'}</b>. Data hasil dekode 100% sama persis bit-per-bit.`
      });
    } else if (moduleKey === 'compress:compare' && ctx.quant && ctx.rle) {
      const q = ctx.quant;
      const r = ctx.rle;
      const rleSmaller = r.compressedBytes < q.compressedBytes;
      items.push({
        type: 'info',
        text: `<b>Quantization (${q.levels} level, Lossy)</b>: ukuran <b>${formatBytes(q.compressedBytes)}</b>, rasio <b>${q.ratio.toFixed(2)}:1</b>, PSNR <b>${q.psnr.toFixed(2)} dB</b>.`
      });
      items.push({
        type: r.compressedBytes > r.rawBytes ? 'warn' : 'good',
        text: `<b>RLE (Lossless)</b>: ukuran <b>${formatBytes(r.compressedBytes)}</b>, rasio <b>${r.ratio.toFixed(2)}:1</b>, PSNR <b>∞ dB</b> (MSE = 0).`
      });
      items.push({
        type: rleSmaller ? 'good' : 'warn',
        text: rleSmaller
          ? 'Pada citra yang sangat datar/sederhana ini, <b>RLE justru lebih hemat</b> sekaligus mempertahankan kualitas lossless 100%.'
          : 'Pada citra kaya detail ini, <b>Quantization jauh lebih hemat ukuran</b>, namun harus mengorbankan akurasi warna (lossy). Coba sampel <b>"Bentuk Solid"</b> atau aktifkan mode Biner RLE untuk melihat keunggulan RLE.'
      });
    } else if (ctx.metrics && ctx.metrics.mse != null) {
      items.push({
        type: 'info',
        text: `Perbandingan piksel terhadap Citra A: MSE = <b>${ctx.metrics.mse.toFixed(2)}</b>, MAE = <b>${ctx.metrics.mae.toFixed(2)}</b>, PSNR = <b>${ctx.metrics.psnr === Infinity ? '∞' : ctx.metrics.psnr.toFixed(2) + ' dB'}</b>.`
      });
    }

    if (items.length === 0) {
      items.push({
        type: 'info',
        text: 'Ubah parameter di panel kiri atau unggah citra sendiri untuk melihat perubahan metrik dan hasil analisis secara langsung.'
      });
    }
    return items;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  window.KomaTheory = {
    THEORY_DB,
    buildDynamicAnalysis,
    formatBytes
  };
})();
