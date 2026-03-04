// script.js - Logika Utama

const video = document.getElementById('video');
const mainCanvas = document.getElementById('mainCanvas');
const startBtn = document.getElementById('startBtn');
const countdownEl = document.getElementById('countdown');
const gallery = document.getElementById('gallery');
const fxLayer = document.getElementById('fx-layer');
const statusText = document.getElementById('status-text');

// State Global
let currentFilter = 'none';
let currentEffect = 'love'; // Default efek

// Aset Partikel untuk 5 Efek Berbeda
const effectAssets = {
  love: ['💖', '💝', '💕', '💗', '🎀'],
  star: ['⭐', '✨', '🌟', '💫', '💛'],
  flower: ['🌸', '🌺', '🌷', '🌼', '🍥'],
  snow: ['❄️', '☁️', '💎', '🤍', '🌬️'],
  cat: ['🐾', '🐱', '🎀', '🍭', '🐾'],
};

// 1. Inisialisasi Kamera saat Halaman Dimuat
async function init() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 1280, height: 720 }, // Resolusi HD
      audio: false,
    });
    video.srcObject = stream;
  } catch (e) {
    alert('Kamera tidak dapat diakses! Pastikan izin kamera sudah diberikan.');
    statusText.innerText = 'Error: Kamera tidak aktif.';
  }
}

// 2. Fungsi Mengganti Filter Warna
function setFilter(filterStr) {
  currentFilter = filterStr;
  video.style.filter = filterStr; // Terapkan ke preview video

  // Update tombol aktif
  document.querySelectorAll('.filter-btn').forEach((btn) => btn.classList.remove('active'));
  event.target.classList.add('active');
}

// 3. Fungsi Mengganti Efek Partikel
function setEffect(eff) {
  currentEffect = eff;

  // Update tombol aktif
  document.querySelectorAll('.eff-btn').forEach((btn) => btn.classList.remove('active'));
  event.target.classList.add('active');
}

// 4. Fungsi Mengambil Nilai dari Radio Tile (Grid & Timer)
function getSelectedValue(name) {
  const selected = document.querySelector(`input[name="${name}"]:checked`);
  return selected ? parseInt(selected.value) : name === 'grid' ? 1 : 3;
}

// 5. Efek Visual
function triggerFlash() {
  fxLayer.classList.add('flash-effect');
  setTimeout(() => fxLayer.classList.remove('flash-effect'), 300);
}

function spawnParticles() {
  const icons = effectAssets[currentEffect];
  const particleCount = 15; // Jumlah partikel per foto

  for (let i = 0; i < particleCount; i++) {
    setTimeout(() => {
      const p = document.createElement('div');
      p.className = 'particle';
      // Pilih ikon acak dari aset efek yang dipilih
      p.innerText = icons[Math.floor(Math.random() * icons.length)];
      // Posisi horizontal acak (0% - 100%)
      p.style.left = Math.random() * 100 + '%';
      // Ukuran acak sedikit (20px - 40px)
      p.style.fontSize = Math.random() * 20 + 20 + 'px';

      fxLayer.appendChild(p);

      // Hapus elemen setelah animasi selesai (3 detik sesuai CSS)
      setTimeout(() => p.remove(), 3000);
    }, i * 150); // Jedakan kemunculan partikel
  }
}

// --- 6. LOGIKA UTAMA: SESI FOTO ---
startBtn.addEventListener('click', async () => {
  // Ambil pilihan terbaru user
  const totalPhotos = getSelectedValue('grid');
  const timerDelay = getSelectedValue('timer');

  startBtn.disabled = true;
  const capturedFrames = [];

  // Looping Foto Berdasarkan Jumlah Grid
  for (let i = 1; i <= totalPhotos; i++) {
    statusText.innerText = `Pose! Foto ke-${i} dari ${totalPhotos}`;

    // Munculkan partikel selama countdown
    spawnParticles();

    // Timer countdown sesuai pilihan
    await runCountdown(timerDelay);

    // Cekrek!
    triggerFlash();

    // Ambil frame dari video ke canvas temporer
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    const ctx = tempCanvas.getContext('2d');

    // Terapkan Filter & Mirror (agar hasil sama seperti di layar)
    ctx.filter = currentFilter;
    ctx.translate(tempCanvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0);

    capturedFrames.push(tempCanvas);
  }

  statusText.innerText = 'Selesai! Sedang mencetak grid fotomu... ✨';

  // Gabungkan Semua Foto ke Satu Canvas Grid
  createGridCanvas(capturedFrames, totalPhotos);

  statusText.innerText = 'Cek hasilnya di bawah, Airin! 💖 Klik Start lagi untuk foto baru.';
  startBtn.disabled = false;
});

// Fungsi Countdown
function runCountdown(sec) {
  return new Promise((resolve) => {
    let time = sec;
    countdownEl.innerText = time;
    // Ganti warna timer jadi pink tua kalau sudah dekat (<=3s)
    if (time <= 3) countdownEl.style.color = '#ff4d6d';
    else countdownEl.style.color = 'white';

    const intrvl = setInterval(() => {
      time--;
      if (time > 0) {
        countdownEl.innerText = time;
        if (time <= 3) countdownEl.style.color = '#ff4d6d';
      } else {
        clearInterval(intrvl);
        countdownEl.innerText = '📸';
        countdownEl.style.color = 'white';
        // Beri jeda sebentar setelah "📸" sebelum ambil foto
        setTimeout(() => {
          countdownEl.innerText = '';
          resolve();
        }, 600);
      }
    }, 1000);
  });
}

// Fungsi Menggabungkan Grid (Vertikal Grid 2 Kolom)
function createGridCanvas(images, total) {
  const ctx = mainCanvas.getContext('2d');
  const w = images[0].width;
  const h = images[0].height;
  const pad = 60; // Margin Bingkai

  // Tentukan Layout Grid (Otomatis)
  let cols = total === 1 ? 1 : 2; // Maksimal 2 kolom vertikal
  let rows = Math.ceil(total / cols);

  // Set Ukuran Canvas Utama
  mainCanvas.width = w * cols + pad * (cols + 1);
  mainCanvas.height = h * rows + pad * (rows + 1) + 120; // Ekstra 120px buat nama

  // Warna Bingkai Pink Pastel
  ctx.fillStyle = '#ffc4d6';
  ctx.fillRect(0, 0, mainCanvas.width, mainCanvas.height);

  // Gambar satu per satu dengan penyesuaian posisi
  images.forEach((img, idx) => {
    const colIdx = idx % cols;
    const rowIdx = Math.floor(idx / cols);

    // Hitung posisi x dan y
    let x = pad + colIdx * (w + pad);
    let y = pad + rowIdx * (h + pad);

    // Jika foto terakhir ganjil di grid 2 kolom (misal foto ke-3 dari 3, ke-5 dari 5)
    // Geser foto terakhir itu ke tengah canvas
    if (total % 2 !== 0 && idx === total - 1 && cols === 2) {
      x = mainCanvas.width / 2 - w / 2;
    }

    ctx.drawImage(img, x, y, w, h);
  });

  // Label Nama (Branding)
  ctx.fillStyle = '#ff85a2';
  ctx.font = 'bold 60px Arial'; // Canvas susah import Swash, pakai Arial Bold
  ctx.textAlign = 'center';
  ctx.fillText('Fotobooth Airin', mainCanvas.width / 2, mainCanvas.height - 50);

  // Tampilkan di Galeri
  const imgUrl = mainCanvas.toDataURL('image/png');
  const wrap = document.createElement('div');
  wrap.className = 'photo-item';
  wrap.innerHTML = `<img src="${imgUrl}"><br>
        <a href="${imgUrl}" download="Airin_Photobooth_${total}.png">Simpan ✨</a>`;
  gallery.prepend(wrap);
}

// Jalankan Kamera
init();
