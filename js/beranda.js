/* ========================================================================
   KAMUS SINGKAT (halaman daftar)
   - document, getElementById, innerHTML, createElement, className, appendChild
   - textContent, setAttribute, encodeURIComponent, addEventListener, DOMContentLoaded
   - window.BlogStorage = modul di penyimpanan.js (bukan API browser)
   Rincian lengkap mirip kelola.js: lihat komentar di sana / di penyimpanan.js
   ======================================================================== */

/* ============================================
   beranda.js — logika halaman index.html (beranda)
   Tugas: tampilkan daftar semua postingan
   Ketergantungan: BlogStorage di penyimpanan.js
   ============================================ */

/**
 * Menjalankan isi awal: isi contoh bila perlu, lalu gambar daftar
 * API: window.BlogStorage, tampilkanDaftarPostingan, document.addEventListener
 * Dipanggil setelah HTML selesai dimuat (satu kali)
 */
function mulaiHalamanBeranda() {
  // isiContohJikaKosong: hanya jika belum pernah simpan apapun — supaya teman tidak bingung halaman kosong
  if (window.BlogStorage) {
    BlogStorage.isiContohJikaKosong();
  }
  tampilkanDaftarPostingan();
}

/**
 * Membaca semua postingan dari storage lalu membuat <li> untuk masing-masing
 * API: getElementById, innerHTML, removeAttribute, setAttribute, for, appendChild
 * Elemen target: #daftar-postingan, #pesan-kosong
 */
function tampilkanDaftarPostingan() {
  var elemenListDaftar = document.getElementById('daftar-postingan');
  var elemenPesanKosong = document.getElementById('pesan-kosong');
  if (!elemenListDaftar) {
    return;
  }
  elemenListDaftar.innerHTML = '';
  if (!window.BlogStorage) {
    return;
  }

  var daftarPostingan = BlogStorage.ambilSemuaPostingan();
  if (daftarPostingan.length === 0) {
    if (elemenPesanKosong) {
      elemenPesanKosong.removeAttribute('hidden');
    }
    return;
  }
  if (elemenPesanKosong) {
    elemenPesanKosong.setAttribute('hidden', 'true');
  }

  // Ulangi setiap posting: buat <li> berisi kartu + tautan ke baca.html?id=...
  for (var indeks = 0; indeks < daftarPostingan.length; indeks++) {
    var postingSatu = daftarPostingan[indeks];
    var itemListKartu = buatKartuPostingan(postingSatu);
    elemenListDaftar.appendChild(itemListKartu);
  }
}

/**
 * Membangun satu <li> berisi kartu judul, cuplikan, meta
 * API: createElement, className, textContent, href, setAttribute, appendChild, BlogStorage
 * @param {Object} posting - { id, judul, isi, waktuDibuat, penulis }
 * @returns {HTMLLIElement}
 */
function buatKartuPostingan(posting) {
  var itemListKartu = document.createElement('li');
  itemListKartu.className = 'kartu-postingan';

  var elemenHeadingJudul = document.createElement('h2');
  elemenHeadingJudul.className = 'kartu-judul';

  var tautanKeBaca = document.createElement('a');
  // encodeURIComponent: aman jika id memuat karakter aneh di URL
  tautanKeBaca.href = 'baca.html?id=' + encodeURIComponent(posting.id);
  tautanKeBaca.textContent = posting.judul || 'Tanpa judul';
  tautanKeBaca.setAttribute('aria-label', 'Baca: ' + (posting.judul || 'artikel'));
  elemenHeadingJudul.appendChild(tautanKeBaca);

  var paragrafCuplikan = document.createElement('p');
  paragrafCuplikan.className = 'kartu-cuplikan';
  paragrafCuplikan.textContent = BlogStorage.buatRingkasan(posting.isi, 120);

  var paragrafMeta = document.createElement('p');
  paragrafMeta.className = 'kartu-meta';
  var teksTanggalTampil = BlogStorage.formatTanggal(posting.waktuDibuat);
  paragrafMeta.textContent = (posting.penulis || 'Anonim') + (teksTanggalTampil ? ' · ' + teksTanggalTampil : '');

  itemListKartu.appendChild(elemenHeadingJudul);
  itemListKartu.appendChild(paragrafCuplikan);
  itemListKartu.appendChild(paragrafMeta);
  return itemListKartu;
}

// DOMContentLoaded: tunggu struktur HTML siap sebelum baca getElementById
document.addEventListener('DOMContentLoaded', mulaiHalamanBeranda);
