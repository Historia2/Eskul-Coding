/* ========================================================================
   KAMUS API (bacalah dulu) — file ini memakai fitur bawaan browser
   (disepakati namanya "Web API"). Intinya: kita perintah JavaScript
   mengubah halaman, membaca alamat, menyimpan data, dsb.
   ------------------------------------------------------------------------
   1) document
      - "Dokumen" = halaman HTML yang sedang dibuka (pohon elemen: body,
        form, tabel, ...).
   2) document.getElementById("namaId")
      - Cari SATU elemen di HTML yang punya atribut id="namaId".
      - Jika ketemu, dapat "pegangan" (objek) ke elemen itu. Jika tidak
        ketemu, dapat null (tiada).
      - id harus unik: satu halaman, satu id tidak boleh dobel.
   3) document.createElement("tag")
      - Buat elemen HTML baru di memori, belum tentu tampil. Contoh:
        createElement("tr") = baris tabel baru, createElement("button")
        = tombol baru. Nanti kita tempel ke halaman dengan appendChild.
   4) variabelElemen.appendChild(anak)
      - Tambahkan anak di dalam induk. Contoh: isi tabel (tbody) diberi
        baris (tr) dengan appendChild.
   5) variabelElemen.innerHTML = "" atau "..."
      - Ganti isi HTML di dalam elemen. Di sini kita pakai = "" untuk
        mengosongkan isi (hapus baris tabel lama sebelum isi ulang).
   6) variabelElemen.textContent = "teks"
      - Isi teks yang terlihat (aman untuk teks biasa; tidak dianggap
        kode HTML). Tombol, label, isi artikel: cocok dengan textContent.
   7) variabelElemen.value = "..."  (khusus input, textarea, select)
      - Baca/tulis isi yang user ketik di form.
   8) variabelElemen.setAttribute("nama", "nilai")
      - Set atribut HTML, contoh: setAttribute("hidden", "true") atau
        setAttribute("data-id", idPostingan).
   9) variabelElemen.getAttribute("nama")
      - Baca nilai atribut, contoh: data-id pada tombol Edit.
   10) variabelElemen.removeAttribute("hidden")
      - Hapus atribut (mis. sembunyikan/ tampil: di HTML, hidden artinya
         tidak tampil sampai atributnya dihapus lewat script).
   11) variabelElemen.addEventListener("click", namaFungsi)
      - "Kalau user melakukan aksi X, panggil fungsi Y."
      - "click" = klik mouse. "submit" = form mau dikirim.
      - Fungsi handler dipanggil tanpa tanda () di sini: kita lewat
        referensi fungsi (bukan panggil langsung).
   12) document.addEventListener("DOMContentLoaded", namaFungsi)
      - DOM = struktur elemen di halaman. "ContentLoaded" = konten HTML
         sudah termuat, aman untuk getElementById. Tanpa ini, skrip
         terlalu awal kadang belum menemukan elemen.
   13) peristiwaForm.preventDefault()  (peristiwaForm = objek kejadian
        "event" saat form submit)
      - Cegah perilaku bawaan form: mengirim ulang halaman. Kita
         mau proses data dengan JavaScript saja, tanpa refresh penuh.
   14) window
      - "Jendela" browser: tab/sesi. Banyak API global menempel di sini.
   15) window.location
      - Informasi alamat (URL) halaman saat ini.
   16) window.location.search
      - Bagian alamat setelah tanda tanya, contoh: ?edit=p_123_abc
   17) window.history.replaceState(keadaan, judul, urlBaru)
      - Ganti alamat di bilah alamat TANPA memuat ulang halaman penuh
        (cocok untuk ?edit= agar bisa disalin).
   18) window.confirm("pertanyaan")
      - Tampilkan kotak "OK / Batal". Jika user OK → true, Batal → false.
   19) window.BlogStorage  (bukan bawaan browser; dari penyimpanan.js)
      - Objek kustom kita: membungkus localStorage (penyimpanan abadi
         di browser per alamat asal) untuk data postingan.
   20) String(x) dan .trim()
      - String(x) = pastikan jadi teks. .trim() = buang spasi kiri/kanan.
   21) encodeURIComponent(teks)
      - Ubah teks agar aman jadi bagian alamat (spasi, simbol, ...).
   22) decodeURIComponent(teks)
      - Kebalikan: dari alamat jadi teks asli.
   23) teks.slice(awal, akhir) / .split("pemisah")
      - Potong irisan string / potong jadi array bagian-bagian.
   24) "a" + "b"  (gabung string)
   25) for (var indeks = 0; indeks < n; indeks++)  — perulangan indeks
   26) if (a) { ... }  — jika a "benar" (bukan null, bukan 0, bukan "",
        bukan false), jalankan blok.
   27) Elemen.scrollIntoView({ behavior: "smooth", block: "start" })
      - Gulir halaman supaya elemen kelihatan (halus ke atas baris form).
   28) el.style.color = "..."  — set gaya tampilan langsung (warna teks).
   29) typeof elemenUtama.scrollIntoView === "function"  — cek apakah
        browser punya fungsi scrollIntoView (hindari error di lingkungan aneh).
   ======================================================================== */

/* ============================================
   kelola.js — logika halaman kelola.html
   Tugas: form tambah/edit, tabel aksi, hapus
   URL optional: ?edit=id untuk isi form otomatis
   Ketergantungan: skrip penyimpanan.js (objek window.BlogStorage)
   ============================================ */

/**
 * Mengekstrak nilai satu param dari alamat, mis. ?edit=ID&lain=1
 * API: window.location.search, String.prototype.slice, split, decodeURIComponent
 * @param {string} nama - nama param, contoh: "edit"
 * @returns {string|null} nilai atau null jika tidak ada
 */
function ambilParamDariAlamat(nama) {
  // location.search = mis. "?edit=abc" atau "" (kosong)
  var teksSetelahTandaTanya = window.location.search;
  if (!teksSetelahTandaTanya || teksSetelahTandaTanya.length < 2) {
    return null;
  }
  // Buang karakter "?" di posisi 0: "?edit=..." jadi "edit=..."
  teksSetelahTandaTanya = teksSetelahTandaTanya.slice(1);
  // Jika ada banyak param, dipisah "&" → ["edit=abc", "x=1"]
  var potongan = teksSetelahTandaTanya.split('&');
  for (var indeks = 0; indeks < potongan.length; indeks++) {
    // Satu param "kunci=nilai" → ["kunci", "nilai"]
    var pasangan = potongan[indeks].split('=');
    // decodeURIComponent: alamat memakai %20 untuk spasi, dll.
    var kunci = decodeURIComponent(pasangan[0] || '');
    if (kunci === nama) {
      return decodeURIComponent(pasangan[1] || '');
    }
  }
  return null;
}

/**
 * String aman + buang spasi ujung (API: String, trim)
 * @param {string} teksMentah
 * @returns {string}
 */
function teksBersih(teksMentah) {
  return (teksMentah == null ? '' : String(teksMentah)).trim();
}

/**
 * Ubah tampilan form: mode tambah vs edit
 * API: document.getElementById, .value, .textContent, setAttribute, removeAttribute
 * @param {string|null} idSedangEdit
 */
function setModeForm(idSedangEdit) {
  // getElementById: ambil input hidden, tombol simpan, tombol batal
  var inputHiddenId = document.getElementById('id-edit');
  var tombolSimpan = document.getElementById('tombol-simpan');
  var tombolBatal = document.getElementById('tombol-batal-edit');
  if (inputHiddenId) {
    // value = isi di dalam input (bukan tampil ke user jika type hidden)
    inputHiddenId.value = idSedangEdit || '';
  }
  if (tombolSimpan) {
    // textContent = teks di dalam tombol (bukan innerHTML; cukup teks)
    tombolSimpan.textContent = idSedangEdit ? 'Perbarui postingan' : 'Simpan postingan';
  }
  if (tombolBatal) {
    if (idSedangEdit) {
      // Hapus atribut hidden = elemen tampil (per HTML5)
      tombolBatal.removeAttribute('hidden');
    } else {
      // Sembunyikan tombol batal bila bukan mode edit
      tombolBatal.setAttribute('hidden', 'true');
    }
  }
}

/**
 * Kosongkan field form + kembali ke mode tambah
 * API: getElementById, .value
 */
function kosongkanForm() {
  var inputHiddenId = document.getElementById('id-edit');
  var inputPenulis = document.getElementById('input-penulis');
  var inputJudul = document.getElementById('input-judul');
  var inputIsi = document.getElementById('input-isi');
  if (inputHiddenId) {
    inputHiddenId.value = '';
  }
  if (inputPenulis) {
    inputPenulis.value = '';
  }
  if (inputJudul) {
    inputJudul.value = '';
  }
  if (inputIsi) {
    inputIsi.value = '';
  }
  setModeForm(null);
}

/**
 * Isi form dari satu objek posting
 * API: getElementById, .value, setModeForm, element.scrollIntoView, typeof
 * @param {Object} posting
 */
function isiFormDariPosting(posting) {
  if (!posting) {
    return;
  }
  var inputHiddenId = document.getElementById('id-edit');
  var inputPenulis = document.getElementById('input-penulis');
  var inputJudul = document.getElementById('input-judul');
  var inputIsi = document.getElementById('input-isi');
  if (inputHiddenId) {
    inputHiddenId.value = posting.id || '';
  }
  if (inputPenulis) {
    inputPenulis.value = posting.penulis || '';
  }
  if (inputJudul) {
    inputJudul.value = posting.judul || '';
  }
  if (inputIsi) {
    inputIsi.value = posting.isi || '';
  }
  setModeForm(posting.id || null);
  // scrollIntoView: gulir layar agar form terlihat (API geometri/scroll)
  if (inputPenulis && typeof inputPenulis.scrollIntoView === 'function') {
    inputPenulis.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/**
 * Gambar ulang tabel: kosong dulu, isi per baris dari data
 * API: getElementById, .innerHTML, BlogStorage, .length, for, appendChild, set/removeAttribute
 */
function tampilkanTabel() {
  // tbody: badan tabel (tempat <tr> untuk setiap post)
  var isiTbody = document.getElementById('isi-tabel');
  // Paragraf "belum ada data" bila tabel kosong
  var paragrafKosong = document.getElementById('pesan-tabel-kosong');
  if (!isiTbody || !window.BlogStorage) {
    return;
  }
  // innerHTML = "" : hapus semua <tr> lama sebelum menggambar ulang
  isiTbody.innerHTML = '';
  // BlogStorage: objek dari penyimpanan.js (bukan API browser murni)
  var daftarPostingan = BlogStorage.ambilSemuaPostingan();
  if (daftarPostingan.length === 0) {
    if (paragrafKosong) {
      paragrafKosong.removeAttribute('hidden');
    }
    return;
  }
  if (paragrafKosong) {
    paragrafKosong.setAttribute('hidden', 'true');
  }
  for (var indeks = 0; indeks < daftarPostingan.length; indeks++) {
    var barisTabel = buatBarisTabel(daftarPostingan[indeks]);
    // appendChild: satukan <tr> ke dalam <tbody>
    isiTbody.appendChild(barisTabel);
  }
}

/**
 * Satu baris tabel = satu posting (judul, tanggal, tombol)
 * API: createElement, textContent, href, encodeURIComponent, setAttribute, addEventListener, appendChild
 * @param {Object} posting
 * @returns {HTMLTableRowElement}
 */
function buatBarisTabel(posting) {
  // createElement: buat node HTML baru; belum tampil sampai appendChild
  var baris = document.createElement('tr');

  var selJudul = document.createElement('td');
  var tautanBaca = document.createElement('a');
  // .href = tujuan saat klik; encodeURIComponent: id aman untuk URL
  tautanBaca.href = 'baca.html?id=' + encodeURIComponent(posting.id);
  tautanBaca.textContent = posting.judul || 'Tanpa judul';
  selJudul.appendChild(tautanBaca);

  var selTanggal = document.createElement('td');
  selTanggal.textContent = BlogStorage.formatTanggal(posting.waktuDiubah || posting.waktuDibuat) || '—';

  var selAksi = document.createElement('td');
  var wadahTindakan = document.createElement('div');
  wadahTindakan.className = 'tabel-aksi';

  var tombolEdit = document.createElement('button');
  tombolEdit.type = 'button';
  tombolEdit.className = 'tombol';
  // data-id: atribut kustom; kita baca nanti dengan getAttribute
  tombolEdit.setAttribute('data-id', posting.id);
  tombolEdit.textContent = 'Edit';
  // addEventListener: saat klik, jalankan onKlikEditDariTabel; "this" = tombol ini
  tombolEdit.addEventListener('click', onKlikEditDariTabel);

  var tombolHapus = document.createElement('button');
  tombolHapus.type = 'button';
  tombolHapus.className = 'tombol tombol--bahaya';
  tombolHapus.setAttribute('data-id', posting.id);
  tombolHapus.textContent = 'Hapus';
  tombolHapus.addEventListener('click', onKlikHapusDariTabel);

  wadahTindakan.appendChild(tombolEdit);
  wadahTindakan.appendChild(tombolHapus);
  selAksi.appendChild(wadahTindakan);
  baris.appendChild(selJudul);
  baris.appendChild(selTanggal);
  baris.appendChild(selAksi);
  return baris;
}

/**
 * Handler klik Edit: isi form + ganti alamat (optional)
 * API: this.getAttribute, BlogStorage, history.replaceState, encodeURIComponent
 */
function onKlikEditDariTabel() {
  // "this" = elemen yang diklik; getAttribute baca data-id
  var idPostingan = this.getAttribute('data-id');
  if (!idPostingan || !BlogStorage) {
    return;
  }
  var posting = BlogStorage.cariDenganId(idPostingan);
  isiFormDariPosting(posting);
  tampilkanPesanForm('Mengubah: ' + (posting && posting.judul ? posting.judul : idPostingan), false);
  if (window.history && window.history.replaceState) {
    // replaceState: ubah teks alamat di bilah tanpa reload
    window.history.replaceState(null, '', 'kelola.html?edit=' + encodeURIComponent(idPostingan));
  }
}

/**
 * Handler klik Hapus: window.confirm, BlogStorage.hapusDenganId, refresh tabel
 * API: confirm, getElementById, getAttribute, getElementById.value, history.replaceState
 */
function onKlikHapusDariTabel() {
  var idPostingan = this.getAttribute('data-id');
  if (!idPostingan) {
    return;
  }
  // confirm: pop-up native browser; hati string dari user (di sini teks tetap)
  if (!window.confirm('Yakin hapus postingan ini? Tindakan tidak bisa di-undo.')) {
    return;
  }
  if (!BlogStorage) {
    return;
  }
  // Bandingkan: bila kita sedang edit post yang sama, kosongkan form
  var inputHiddenId = document.getElementById('id-edit');
  var idDiFormSedangEdit = inputHiddenId ? inputHiddenId.value : '';
  BlogStorage.hapusDenganId(idPostingan);
  if (idDiFormSedangEdit === idPostingan) {
    kosongkanForm();
  }
  tampilkanPesanForm('Post terhapus.', false);
  tampilkanTabel();
  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, '', 'kelola.html');
  }
}

/**
 * Pesan di bawah form (teks + warna)
 * API: getElementById, .textContent, .style
 * @param {string} teks
 * @param {boolean} error
 */
function tampilkanPesanForm(teks, error) {
  var elemenPesan = document.getElementById('pesan-form');
  if (!elemenPesan) {
    return;
  }
  elemenPesan.textContent = teks || '';
  if (error) {
    // style = objek gaya tampil di layar (CSS)
    elemenPesan.style.color = '#b00020';
  } else {
    // var() adalah nilai variabel CSS dari file style.css
    elemenPesan.style.color = 'var(--warna-teks-penjelas)';
  }
}

/**
 * Form submit: cegah reload, baca value, panggil BlogStorage
 * API: Event.preventDefault, getElementById, .value, teksBersih, String, BlogStorage, history
 * @param {Event} peristiwaForm - objek kejadian; preventDefault cegah kirim form klasik
 */
function onSubmitForm(peristiwaForm) {
  peristiwaForm.preventDefault();
  if (!window.BlogStorage) {
    tampilkanPesanForm('Storage tidak tersedia.', true);
    return;
  }
  // Satu kali getElementById per field: pegang elemen, lalu baca .value
  var elemenInputHiddenId = document.getElementById('id-edit');
  var elemenInputPenulis = document.getElementById('input-penulis');
  var elemenInputJudul = document.getElementById('input-judul');
  var elemenTextareaIsi = document.getElementById('input-isi');
  var idDariFormHidden = teksBersih(elemenInputHiddenId ? elemenInputHiddenId.value : '');
  var teksPenulis = teksBersih(elemenInputPenulis ? elemenInputPenulis.value : '');
  var teksJudul = teksBersih(elemenInputJudul ? elemenInputJudul.value : '');
  var teksIsi = elemenTextareaIsi ? elemenTextareaIsi.value : '';
  teksIsi = teksIsi == null ? '' : String(teksIsi).trim();
  if (!teksJudul) {
    tampilkanPesanForm('Isi judul wajib.', true);
    return;
  }
  if (idDariFormHidden) {
    // Mode ubah: id sudah ada → perbarui di localStorage
    var postingYangDiperbarui = BlogStorage.perbarui(idDariFormHidden, { judul: teksJudul, isi: teksIsi, penulis: teksPenulis || 'Anonim' });
    if (postingYangDiperbarui) {
      tampilkanPesanForm('Perubahan tersimpan.', false);
    } else {
      tampilkanPesanForm('Gagal memperbarui. Cek localStorage penuh?', true);
      return;
    }
  } else {
    // Mode baru: buat entri dengan id baru
    var postingYangBaruTersimpan = BlogStorage.simpanBaru({ judul: teksJudul, isi: teksIsi, penulis: teksPenulis || 'Anonim' });
    if (postingYangBaruTersimpan) {
      tampilkanPesanForm('Postingan baru tersimpan. Lihat di Daftar.', false);
    } else {
      tampilkanPesanForm('Gagal menyimpan. Cek localStorage penuh?', true);
      return;
    }
  }
  kosongkanForm();
  tampilkanTabel();
  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, '', 'kelola.html');
  }
}

/**
 * Batal mode edit: kosongkan + pesan
 * API: fungsi lokal, history
 */
function onBatalEdit() {
  kosongkanForm();
  tampilkanPesanForm('Mode edit dibatalkan.', false);
  if (window.history && window.history.replaceState) {
    window.history.replaceState(null, '', 'kelola.html');
  }
}

/**
 * Buka laman dengan ?edit=id → isi form
 * API: ambilParamDariAlamat, BlogStorage, isiFormDariPosting
 */
function cekParamEditDariAlamat() {
  var idDariParamEdit = ambilParamDariAlamat('edit');
  if (!idDariParamEdit || !window.BlogStorage) {
    return;
  }
  var postingDariId = BlogStorage.cariDenganId(idDariParamEdit);
  if (postingDariId) {
    isiFormDariPosting(postingDariId);
  }
}

/**
 * Titik awal: setelah HTML siap
 * API: getElementById, addEventListener "submit" dan "click"
 */
function mulaiHalamanKelola() {
  isiContohAgarBisaCobaJikaKosong();
  var formPosting = document.getElementById('form-posting');
  if (formPosting) {
    // "submit" terjadi saat user pencet Enter di field atau klik Simpan
    formPosting.addEventListener('submit', onSubmitForm);
  }
  var tombolBatalEdit = document.getElementById('tombol-batal-edit');
  if (tombolBatalEdit) {
    tombolBatalEdit.addEventListener('click', onBatalEdit);
  }
  tampilkanTabel();
  cekParamEditDariAlamat();
}

/**
 * Isi contoh data sekali bila belum pernah simpan
 * API: window.BlogStorage (isiContohJikaKosong di dalam penyimpanan.js memakai localStorage)
 */
function isiContohAgarBisaCobaJikaKosong() {
  if (window.BlogStorage) {
    BlogStorage.isiContohJikaKosong();
  }
  // tampilkanTabel() dipanggil setelah ini dari mulaiHalamanKelola
}

// "DOMContentLoaded" = jangan jalankan sebelum elemen <body> punya isi
document.addEventListener('DOMContentLoaded', mulaiHalamanKelola);
