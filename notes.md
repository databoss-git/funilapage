# Developer Notes & Architecture Guide — Funilapage

Dokumentasi teknis ini merangkum struktur, *tech stack*, mekanisme *internal scroll*, serta panduan pengembangan untuk template **Funilapage** (`landing-page-per-section-internal-scroll`).

---

## 1. Tech Stack (Zero-Dependency)

Template ini dirancang tanpa *framework* maupun pustaka eksternal (tanpa React, Tailwind, Bootstrap, jQuery, atau Swiper.js) untuk menjaga performa pemuatan instan dan kemudahan pemeliharaan:

| Lapisan | Teknologi | Peran Utama |
| :--- | :--- | :--- |
| **Struktur** | **HTML5 Semantik** | Mengatur 5 bagian utama (`<section class="slide">`), navigasi atas (`<header>`), indikator titik (`<aside>`), dan modal dialog. |
| **Tata Letak & Visual** | **CSS3 Modern** | CSS Custom Properties (*Design Tokens*), CSS Grid & Flexbox, Glassmorphism (`backdrop-filter`), transisi `cubic-bezier`, dan `@keyframes`. |
| **Interaktivitas Pure CSS** | **CSS Selectors** | Menggunakan `input[type="radio"]:checked` untuk tab interaktif dan `:target` untuk modal pratinjau tanpa JavaScript. |
| **Logika State** | **Vanilla JS (ES6+)** | Sekitar ~65 baris kode murni untuk perpindahan *section* aktif, *reset* posisi *scroll* internal, navigasi *keyboard*, dan penyimpanan tema (`localStorage`). |
| **Aset Grafis** | **SVG / WebP / JPG** | 5 ilustrasi latar vektor bawaan (`img-09.svg` s.d. `img-89.svg`) yang tajam di semua resolusi layar. |

---

## 2. Arsitektur Inti: Locked Section + Smart Internal Scroll

Masalah umum pada tata letak *full-screen slide* adalah konten yang terpotong saat dibuka di layar ponsel (*mobile*) atau mode *landscape*. Funilapage mengatasinya dengan struktur 3 lapis pada setiap `<section class="slide">`:

```html
<section class="slide active" data-index="0" style="--bg-img: url('assets/img/background/img-09.svg');">
  <div class="slide-bg"></div>       <!-- Lapisan 1: Gambar latar diam -->
  <div class="slide-overlay"></div>  <!-- Lapisan 2: Overlay kontras tema -->
  <div class="slide-scroll">         <!-- Lapisan 3: Area scroll internal -->
    <div class="container slide-inner">
      <!-- Konten Section -->
    </div>
  </div>
</section>
```

### Cara Kerja Setiap Lapisan:
1. **Viewport Terkunci (`html, body` & `.stage-viewport`)**
   - Menggunakan `height: 100dvh; overflow: hidden;` sehingga **tidak ada *scrollbar* utama halaman** dan pengguna tidak akan berpindah *section* secara tidak sengaja saat menggulir layar.
2. **Transisi Antar-Section (`.slide` & `.slide.active`)**
   - Seluruh *section* ditumpuk (`position: absolute; inset: 0;`). Hanya *section* aktif (`.active`) yang memiliki `opacity: 1; visibility: visible; pointer-events: auto;`.
   - Perpindahan dikendalikan melalui tombol navbar atas, indikator titik samping, tombol panah `↑` / `↓`, atau tombol *keyboard* (`PageUp` / `PageDown` dan `ArrowUp` / `ArrowDown`).
3. **Scroll Internal Mandiri (`.slide-scroll` & `.slide-inner`)**
   - `.slide-scroll` menerapkan `height: 100%; overflow-y: auto; overscroll-behavior: contain;`.
   - `.slide-inner` menerapkan `margin-top: auto; margin-bottom: auto;`. Jika konten pendek (desktop), konten otomatis berada tepat di tengah vertikal; jika konten panjang (ponsel), konten dapat di-*scroll* dari atas ke bawah dengan mulus.
   - Setiap kali berpindah ke *section* baru, JavaScript otomatis menjalankan `scroller.scrollTop = 0` agar tampilan selalu dimulai dari paling atas.
4. **Latar Belakang Tetap Stabil (`.slide-bg`)**
   - Karena berada di luar `.slide-scroll`, gambar latar tetap diam di tempat dengan animasi *zoom-out* halus (`scale(1.06)` -> `scale(1)`) meskipun konten di dalamnya sedang di-*scroll*.

---

## 3. Peta File & Struktur Direktori

```text
funilapage/
├── index.html          # Struktur markup, navigasi tetap, 5 section, dan modal CSS :target
├── style.css           # Design tokens (:root & light theme), layout 3 lapis, dan responsivitas
├── script.js           # State manager (currentIndex), sinkronisasi navigasi, dan theme toggle
├── README.md           # Dokumentasi umum repositori
├── notes.md            # Catatan teknis & panduan developer (file ini)
├── LICENSE             # Lisensi MIT
├── .gitignore          # Daftar pengecualian file Git
└── assets/
    └── img/
        └── background/ # Aset gambar latar per section
```

---

## 4. Panduan Kustomisasi untuk Developer

### A. Menambah Section Baru
1. Duplikasi elemen `<section class="slide">` di dalam `#stageViewport` pada `index.html`.
2. Perbarui atribut `data-index` secara berurutan (dimulai dari `0`) dan sesuaikan variabel `--bg-img`.
3. Tambahkan tombol navigasi baru dengan atribut `data-goto="INDEX"` di `.nav-menu` dan `.side-dots`:
   ```html
   <button type="button" class="nav-link" data-goto="5">Menu Baru</button>
   <button type="button" class="dot-btn" data-goto="5" title="Menu Baru" aria-label="Section 6"></button>
   ```
4. Penghitung otomatis (`01 / 06`) dan batas tombol `nextBtn` di `script.js` akan menyesuaikan secara dinamis berdasarkan jumlah elemen `.slide`.

### B. Mengganti Gambar Latar & Overlay
- Simpan file gambar baru (`.svg`, `.webp`, atau `.jpg`) di `assets/img/background/`.
- Ubah nilai `--bg-img` pada atribut `style` di masing-masing `<section>`.
- Sesuaikan variabel `--overlay` pada `:root` (mode gelap) dan `[data-theme="light"]` (mode terang) di `style.css` bila kontras teks perlu diperkuat.

### C. Mengubah Skema Warna (Design Tokens)
Edit variabel warna di bagian paling atas `style.css`:
```css
:root {
  --bg: #070b14;
  --surface: rgba(15, 23, 42, 0.58);
  --primary: #3b82f6;
  --accent: #38bdf8;
}
```

### D. Animasi Masuk (Staggered Entrance)
Tambahkan kelas `anim-item` pada elemen di dalam `.slide-inner` agar muncul dengan efek *fade-up* setiap kali *section* diaktifkan. Tambahkan kelas `delay-1`, `delay-2`, atau `delay-3` untuk jeda berurutan.

---

## 5. Aturan Penting & Best Practices

- **Pertahankan `.slide-scroll` dan `.slide-inner`**: Menghapus salah satu pembungkus ini akan merusak pemusatan vertikal di desktop atau memotong konten panjang di layar ponsel.
- **Gunakan Atribut `data-goto="INDEX"`**: Semua tombol atau tautan internal yang memiliki `data-goto` otomatis terhubung ke fungsi `goToSection()` di `script.js`.
- **Pencegahan Konflik Tombol Panah**: *Listener* `keydown` di `script.js` mengecek `activeScroller.scrollHeight > activeScroller.clientHeight + 2`. Jika *section* aktif memiliki *scrollbar* internal, tombol `ArrowUp`/`ArrowDown` tetap berfungsi untuk menggulir teks dan tidak memicu perpindahan *section*.
- **Aksesibilitas**: Aturan `@media (prefers-reduced-motion: reduce)` di `style.css` otomatis menonaktifkan transisi dan animasi bagi pengguna yang membatasi gerakan pada sistem operasi.

---

## 6. Roadmap Pengembangan Opsional

- **URL Hash Sync**: Menyinkronkan *section* aktif ke URL menggunakan `history.replaceState` agar tautan langsung ke *section* tertentu dapat dibagikan tanpa menyisakan karakter `#` saat menutup modal.
- **Mobile Navigation Drawer**: Menambahkan menu *hamburger* khusus untuk layar `< 900px`.
- **Integrasi Form Backend**: Menghubungkan `#contactForm` di `script.js` ke layanan endpoint statis seperti Formspree, Web3Forms, atau Google Apps Script.
