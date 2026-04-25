/* ========================================================================
   KAMUS SINGKAT (penyimpanan lokal)
   - localStorage.getItem / setItem: baca & tulis string (persisten per origin)
   - try { ... } catch (kesalahan) { ... }: tangkap error (mis. private mode, kuota penuh)
   - JSON.parse / JSON.stringify: ubah string JSON ↔ array/objek JavaScript
   - new Date, toISOString, toLocaleDateString, getTime, isNaN: tanggal & waktu
   - Array.isArray, .sort, .push: struktur data daftar postingan
   - Math.random, Date.now: bantu buat id unik sederhana
   (Penjebaran: lihat "KAMUS API" di kelola.js bila butuh langkah per langkah)
   ======================================================================== */

/* ============================================
   penyimpanan.js
   Fungsi-fungsi untuk membaca & menulis data
   postingan ke localStorage di browser.
   Data tidak dikirim ke server — cocok untuk belajar.
   Semua fungsi diberi komentar penjelasan.
   ============================================ */

// Kunci satu-satunya untuk menyimpan array postingan (agar tidak bentrok data lain)
var KUNCI_PENYIMPANAN = 'belajarBlog_postingan_v1';

// Ekspor ke window agar file lain (halaman) bisa memanggil: window.BlogStorage
window.BlogStorage = {
  // --- fungsi bantu internal ---

  /**
   * Membaca string JSON dari localStorage
   * API: localStorage.getItem, try/catch
   * @returns {string|null} string JSON atau null
   */
  bacaTeks: function bacaTeksDariSimpan() {
    try {
      return localStorage.getItem(KUNCI_PENYIMPANAN);
    } catch (kesalahan) {
      // Abaikan: mode privat ketat / akses localStorage ditolak
      return null;
    }
  },

  /**
   * Menulis string ke localStorage
   * API: localStorage.setItem, try/catch
   * @param {string} teksJson
   * @returns {boolean} true jika berhasil
   */
  tulisTeks: function tulisTeksKeSimpan(teksJson) {
    try {
      localStorage.setItem(KUNCI_PENYIMPANAN, teksJson);
      return true;
    } catch (kesalahan) {
      return false;
    }
  },

  /**
   * Membuat id unik sederhana: waktu (ms) + kepingan acak
   * API: Date.now, Math.random, toString, slice
   * @returns {string}
   */
  buatId: function buatIdBaru() {
    return 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 9);
  },

  /**
   * Memformat waktu (ISO) jadi teks tampil, lokal id-ID
   * API: new Date, isNaN, getTime, toLocaleDateString
   * @param {string} waktuIso - contoh: dari new Date().toISOString()
   * @returns {string}
   */
  formatTanggal: function formatTanggalTampil(waktuIso) {
    if (!waktuIso) {
      return '';
    }
    var objekTanggal = new Date(waktuIso);
    if (isNaN(objekTanggal.getTime())) {
      return '';
    }
    return objekTanggal.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  /**
   * Membuat ringkasan satu baris dari isi panjang (untuk kartu di beranda)
   * API: split, length, slice (string)
   * @param {string} isiPenuh
   * @param {number} panjangMaksimalKarakter
   * @returns {string}
   */
  buatRingkasan: function buatRingkasanDariIsi(isiPenuh, panjangMaksimalKarakter) {
    if (!isiPenuh) {
      return '';
    }
    var barisPertama = isiPenuh.split('\n')[0] || isiPenuh;
    if (barisPertama.length > panjangMaksimalKarakter) {
      return barisPertama.slice(0, panjangMaksimalKarakter) + '…';
    }
    return barisPertama;
  },

  // --- operasi data postingan (yang paling sering dipakai) ---

  /**
   * Membaca semua postingan, urut terbaru dulu
   * API: JSON.parse, try/catch, Array.isArray, .sort, perbandingan string waktu
   * @returns {Array<Object>} array objek { id, judul, isi, waktuDibuat, waktuDiubah, penulis }
   */
  ambilSemuaPostingan: function ambilSemuaPostingan() {
    var teksJsonMentah = this.bacaTeks();
    if (!teksJsonMentah) {
      return [];
    }
    try {
      var arrayDariSimpan = JSON.parse(teksJsonMentah);
      if (!Array.isArray(arrayDariSimpan)) {
        return [];
      }
      arrayDariSimpan.sort(function (postingPertama, postingKedua) {
        var waktuBuatA = postingPertama.waktuDibuat || '';
        var waktuBuatB = postingKedua.waktuDibuat || '';
        if (waktuBuatA < waktuBuatB) {
          return 1;
        }
        if (waktuBuatA > waktuBuatB) {
          return -1;
        }
        return 0;
      });
      return arrayDariSimpan;
    } catch (kesalahan) {
      return [];
    }
  },

  /**
   * Mencari satu postingan berdasarkan id
   * @param {string} idPencarian
   * @returns {Object|null}
   */
  cariDenganId: function cariDenganId(idPencarian) {
    if (!idPencarian) {
      return null;
    }
    var semuaPostingan = this.ambilSemuaPostingan();
    for (var indeks = 0; indeks < semuaPostingan.length; indeks++) {
      if (semuaPostingan[indeks].id === idPencarian) {
        return semuaPostingan[indeks];
      }
    }
    return null;
  },

  /**
   * Menyimpan postingan baru (tambah ke ujung array, lalu stringify)
   * API: ambilSemuaPostingan, push, JSON.stringify, tulisTeks, new Date, toISOString, trim
   * @param {Object} dataPosting - minimal { judul, isi, penulis? }
   * @returns {Object|null} objek tersimpan + id, atau null jika gagal
   */
  simpanBaru: function simpanBaru(dataPosting) {
    var semuaPostingan = this.ambilSemuaPostingan();
    var waktuSekarangIso = new Date().toISOString();
    var entriBaru = {
      id: this.buatId(),
      judul: (dataPosting.judul || '').trim() || 'Tanpa judul',
      isi: (dataPosting.isi || '').trim(),
      waktuDibuat: waktuSekarangIso,
      waktuDiubah: waktuSekarangIso,
      penulis: (dataPosting.penulis || 'Anonim').trim() || 'Anonim',
    };
    semuaPostingan.push(entriBaru);
    var teksJsonKirim = JSON.stringify(semuaPostingan);
    if (this.tulisTeks(teksJsonKirim)) {
      return entriBaru;
    }
    return null;
  },

  /**
   * Memperbarui postingan yang id-nya sudah ada
   * @param {string} idPencarian
   * @param {Object} perubahan
   * @returns {Object|null}
   */
  perbarui: function perbaruiDenganId(idPencarian, perubahan) {
    if (!idPencarian) {
      return null;
    }
    var semuaPostingan = this.ambilSemuaPostingan();
    for (var indeks = 0; indeks < semuaPostingan.length; indeks++) {
      if (semuaPostingan[indeks].id === idPencarian) {
        if (perubahan.judul !== undefined) {
          semuaPostingan[indeks].judul = (perubahan.judul || '').trim() || 'Tanpa judul';
        }
        if (perubahan.isi !== undefined) {
          semuaPostingan[indeks].isi = (perubahan.isi || '').trim();
        }
        if (perubahan.penulis !== undefined) {
          semuaPostingan[indeks].penulis = (perubahan.penulis || 'Anonim').trim() || 'Anonim';
        }
        semuaPostingan[indeks].waktuDiubah = new Date().toISOString();
        if (this.tulisTeks(JSON.stringify(semuaPostingan))) {
          return semuaPostingan[indeks];
        }
        return null;
      }
    }
    return null;
  },

  /**
   * Menghapus postingan: bangun array baru tanpa id tersebut
   * @param {string} idPencarian
   * @returns {boolean} true jika jumlah data berubah
   */
  hapusDenganId: function hapusDenganId(idPencarian) {
    if (!idPencarian) {
      return false;
    }
    var semuaPostingan = this.ambilSemuaPostingan();
    var arraySetelahHapus = [];
    for (var indeks = 0; indeks < semuaPostingan.length; indeks++) {
      if (semuaPostingan[indeks].id !== idPencarian) {
        arraySetelahHapus.push(semuaPostingan[indeks]);
      }
    }
    if (arraySetelahHapus.length === semuaPostingan.length) {
      return false;
    }
    return this.tulisTeks(JSON.stringify(arraySetelahHapus));
  },

  /**
   * Bila belum pernah ada data, simpan satu artikel contoh
   * @returns {void}
   */
  isiContohJikaKosong: function isiContohJikaKosong() {
    var teksSudahAda = this.bacaTeks();
    if (teksSudahAda) {
      return;
    }
    this.simpanBaru({
      judul: 'Selamat datang di blog belajarmu',
      penulis: 'Eskul Coding',
      isi: 'Ini adalah contoh artikel.\n\nKamu bisa mengubah atau menghapusnya lewat menu Kelola.',
    });
  },
};
