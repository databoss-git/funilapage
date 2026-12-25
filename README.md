# Landing Page Per Section — Internal Scroll Support

Template landing page layar penuh (`100dvh`) yang mengunci perpindahan antar-section (tidak ada scroll antar-section), namun mengizinkan **scroll internal** di dalam masing-masing section apabila tinggi konten melebihi tinggi layar (misalnya pada mode ponsel).

## Cara Kerja
- **Tidak Ada Scroll Antar Section**: `html, body` dan `.stage-viewport` dikunci pada `overflow: hidden`. Menggulir ke batas paling bawah pada suatu section tidak akan memindahkan pengguna ke section berikutnya.
- **Scroll Internal per Section (`.slide-scroll`)**: Setiap `.slide` memiliki pembungkus `.slide-scroll` dengan `height: 100%; overflow-y: auto; overscroll-behavior: contain;`. Saat konten pendek (desktop), konten otomatis berada di tengah layar (`margin-top: auto; margin-bottom: auto`); saat konten panjang (mobile), seluruh elemen seperti kartu pratinjau tetap tampil utuh dan bisa di-scroll dengan mulus.
- **Background Tetap Stabil**: Gambar latar (`.slide-bg`) menempel pada elemen `.slide` di luar `.slide-scroll`, sehingga background tetap diam saat konten di-scroll.
