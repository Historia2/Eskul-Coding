/* ========================================================================
   KAMUS SINGKAT (halaman baca)
   - window.location.search, slice, split, decodeURIComponent: baca ?id=...
   - document, getElementById, setAttribute, removeAttribute, textContent, innerHTML
   - document.title, BlogStorage, addEventListener, DOMContentLoaded
   (Penjelas detail tiap API: lihat bagian "KAMUS API" di kelola.js)
   ======================================================================== */

/* ============================================
   baca.js — logika halaman baca.html
   Tugas: baca ?id=... dari alamat, tampil judul, penulis, isi
   Jika id kosong: tampil pesan & petunjuk
   Ketergantungan: BlogStorage
   ============================================ */

/**
 * Mengekstrak nilai param dari query string, contoh: ?id=abc → "abc"
 * API: location.search, slice, split, decodeURIComponent
 * @param {string} namaParam - nama param, contoh: "id"
 * @returns {string|null} nilai atau null
 */
function ambilParamDariAlamat(namaParam) {
  var teksSetelahTandaTanya = window.location.search;
  if (!teksSetelahTandaTanya || teksSetelahTandaTanya.length < 2) {
    return null;
  }
  teksSetelahTandaTanya = teksSetelahTandaTanya.slice(1);
  var potonganParam = teksSetelahTandaTanya.split('&');
  for (var indeks = 0; indeks < potonganParam.length; indeks++) {
    var pasanganKunciNilai = potonganParam[indeks].split('=');
    var kunciNama = decodeURIComponent(pasanganKunciNilai[0] || '');
    if (kunciNama === namaParam) {
      return decodeURIComponent(pasanganKunciNilai[1] || '');
    }
  }
  return null;
}

/**
 * Menyembunyikan/menampilkan blok: pesan gagal vs artikel utama
 * API: getElementById, setAttribute, removeAttribute (atribut "hidden" di HTML5)
 * @param {boolean} tampilArtikel - true = artikel ketemu
 */
function aturTampilanBaca(tampilArtikel) {
  var elemenPesanGagal = document.getElementById('pesan-gagal');
  var elemenArtikelUtama = document.getElementById('artikel-utama');
  if (elemenPesanGagal) {
    if (tampilArtikel) {
      elemenPesanGagal.setAttribute('hidden', 'true');
    } else {
      elemenPesanGagal.removeAttribute('hidden');
    }
  }
  if (elemenArtikelUtama) {
    if (tampilArtikel) {
      elemenArtikelUtama.removeAttribute('hidden');
    } else {
      elemenArtikelUtama.setAttribute('hidden', 'true');
    }
  }
}

/**
 * Mengisi #artikel-meta, #artikel-judul, #artikel-isi dari objek posting
 * Tautan "Edit" mengarah ke kelola.html?edit=id
 * API: getElementById, textContent, .href, encodeURIComponent
 * @param {Object} posting
 */
function isiElemenArtikel(posting) {
  var elemenBarisMeta = document.getElementById('artikel-meta');
  var elemenJudul = document.getElementById('artikel-judul');
  var elemenIsiTulisan = document.getElementById('artikel-isi');
  var tautanKeKelola = document.getElementById('tautan-kelola');
  if (elemenBarisMeta) {
    var teksTanggalTampil = BlogStorage.formatTanggal(posting.waktuDiubah || posting.waktuDibuat);
    elemenBarisMeta.textContent = (posting.penulis || 'Anonim') + (teksTanggalTampil ? ' · ' + teksTanggalTampil : '');
  }
  if (elemenJudul) {
    elemenJudul.textContent = posting.judul || 'Tanpa judul';
  }
  if (elemenIsiTulisan) {
    elemenIsiTulisan.textContent = posting.isi || '';
  }
  if (tautanKeKelola && posting.id) {
    tautanKeKelola.href = 'kelola.html?edit=' + encodeURIComponent(posting.id);
  }
}

/**
 * Baca id dari URL, cari data, tampilkan; ubah document.title
 * API: ambilParamDariAlamat, BlogStorage.cariDenganId, isiElemenArtikel, aturTampilanBaca, document.title
 */
function mulaiHalamanBaca() {
  if (!window.BlogStorage) {
    aturTampilanBaca(false);
    return;
  }
  var idPostingan = ambilParamDariAlamat('id');
  if (!idPostingan) {
    isiPesanBacaKosong();
    aturTampilanBaca(false);
    return;
  }
  var postingDitemukan = BlogStorage.cariDenganId(idPostingan);
  if (!postingDitemukan) {
    aturTampilanBaca(false);
    return;
  }
  isiElemenArtikel(postingDitemukan);
  aturTampilanBaca(true);
  if (postingDitemukan.judul) {
    document.title = postingDitemukan.judul + ' — Blog Belajar';
  }
}

/**
 * baca.html tanpa ?id=: tampil petunjuk (ganti isi #pesan-gagal, pakai innerHTML karena ada <a> & <code>)
 * API: getElementById, removeAttribute, innerHTML
 */
function isiPesanBacaKosong() {
  var elemenPesanGagal = document.getElementById('pesan-gagal');
  if (elemenPesanGagal) {
    elemenPesanGagal.removeAttribute('hidden');
    elemenPesanGagal.innerHTML = 'Buka dulu <a href="index.html">daftar artikel</a> lalu pilih judul, atau sertakan <code>?id=</code> di alamat. Contoh: <code>baca.html?id=</code> + id postingan dari Kelola.';
  }
}

document.addEventListener('DOMContentLoaded', mulaiHalamanBaca);
