// Indeks nabi yang sedang dibuka di buku (0 = Adam A.S.)
let indeksNabiAktif = 0;

// Konfigurasi API Kisah Nabi & cache memori
const API_KISAH_NABI_BASE = 'https://api.lolhuman.xyz/api/kisahnabi';
const API_KEY_LOLHUMAN = '0758ebd9732b332ef989c666';
const cacheKisahApi = new Map();

function ambilSlugNabi(nama) {
  return nama
    .replace(/\s*(A\.S\.|S\.A\.W\.)/gi, '')
    .replace(/['’`]/g, '')
    .trim()
    .toLowerCase();
}

async function ambilKisahDariApi(nabi) {
  if (cacheKisahApi.has(nabi.id)) {
    return cacheKisahApi.get(nabi.id);
  }

  const slug = ambilSlugNabi(nabi.name);
  const url = `${API_KISAH_NABI_BASE}/${encodeURIComponent(slug)}?apikey=${encodeURIComponent(API_KEY_LOLHUMAN)}`;

  try {
    const respon = await fetch(url);
    if (!respon.ok) throw new Error(`HTTP ${respon.status}`);

    const data = await respon.json();
    const hasil = data?.result;
    const kisahApi =
      typeof hasil === 'string'
        ? hasil
        : hasil?.story || hasil?.kisah || hasil?.description || '';

    if (data?.status === 200 && kisahApi && kisahApi.trim()) {
      const teksBersih = kisahApi.trim();
      cacheKisahApi.set(nabi.id, teksBersih);
      return teksBersih;
    }
  } catch (err) {
    console.warn(`Gagal mengambil kisah ${nabi.name} dari API, memakai data lokal:`, err);
  }

  return nabi.kisah;
}

/* --------------------------------------------------------------------
   1. JAM REALTIME & KALENDER
   -------------------------------------------------------------------- */
function jalankanJamRealtime() {
  const elJam = document.getElementById('jam-realtime');
  const elTanggal = document.getElementById('tanggal-realtime');
  const elHijriah = document.getElementById('tanggal-hijriah');

  function perbaruiWaktu() {
    const sekarang = new Date();
    
    // Format Jam:Menit:Detik
    const jam = String(sekarang.getHours()).padStart(2, '0');
    const menit = String(sekarang.getMinutes()).padStart(2, '0');
    const detik = String(sekarang.getSeconds()).padStart(2, '0');
    if (elJam) elJam.textContent = `${jam}:${menit}:${detik}`;

    // Format Hari, Tanggal Bulan Tahun (Masehi)
    const opsiTanggal = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    if (elTanggal) elTanggal.textContent = sekarang.toLocaleDateString('id-ID', opsiTanggal);

    // Format Kalender Hijriah (Native Intl)
    if (elHijriah) {
      try {
        const formatHijri = new Intl.DateTimeFormat('id-ID-u-ca-islamic', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
        elHijriah.textContent = formatHijri.format(sekarang);
      } catch (e) {
        elHijriah.textContent = '';
      }
    }
  }

  perbaruiWaktu();
  setInterval(perbaruiWaktu, 1000); // Berdetik setiap 1 detik
}

/* --------------------------------------------------------------------
   2. TAMPILKAN DAFTAR 25 NABI KE KATALOG
   -------------------------------------------------------------------- */
function tampilkanKatalogNabi(daftar = dataNabi) {
  const wadahKatalog = document.getElementById('katalog-grid');
  const infoHasil = document.getElementById('info-hasil-katalog');
  if (!wadahKatalog) return;

  if (infoHasil) {
    infoHasil.textContent = `Menampilkan ${daftar.length} dari ${dataNabi.length} Nabi & Rasul`;
  }

  if (daftar.length === 0) {
    wadahKatalog.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #bad3c8;">Nabi tidak ditemukan.</p>`;
    return;
  }

  // Buat kartu nabi dengan perulangan sederhana
  wadahKatalog.innerHTML = daftar.map(nabi => `
    <div class="kartu-nabi">
      <span class="kartu-nomor">#${nabi.id}</span>
      <div class="kartu-arab">${nabi.arabic}</div>
      <h3 class="kartu-nama">${nabi.name} ${nabi.ululAzmi ? '★' : ''}</h3>
      <div class="kartu-gelar">${nabi.title}</div>
      <p class="kartu-ringkasan">${nabi.kisah.substring(0, 95)}...</p>
      <button class="btn-baca-kartu" onclick="bukaBuku(${nabi.id - 1})">
        Buka Buku Kisah
      </button>
    </div>
  `).join('');
}

/* --------------------------------------------------------------------
   3. LOGIKA BUKA BUKU 3D & GANTI HALAMAN
   -------------------------------------------------------------------- */
function animasiBalikHalaman(arah = 'berikutnya') {
  const lembarFlip = document.getElementById('lembar-flip-3d');
  const bukuTerbuka = document.getElementById('buku-terbuka');

  if (lembarFlip) {
    lembarFlip.classList.remove('flip-berikutnya', 'flip-sebelumnya');
    void lembarFlip.offsetWidth; // Reset animasi CSS
    lembarFlip.classList.add(arah === 'sebelumnya' ? 'flip-sebelumnya' : 'flip-berikutnya');
  }

  if (bukuTerbuka) {
    bukuTerbuka.classList.remove('konten-masuk');
    void bukuTerbuka.offsetWidth;
    bukuTerbuka.classList.add('konten-masuk');
  }
}

function perbaruiTombolNavigasiBuku(indeks) {
  const btnSebelumnya = document.getElementById('btn-buku-sebelumnya');
  const btnBerikutnya = document.getElementById('btn-buku-berikutnya');

  if (btnSebelumnya) btnSebelumnya.disabled = (indeks <= 0);
  if (btnBerikutnya) btnBerikutnya.disabled = (indeks >= dataNabi.length - 1);
}

function bukaBuku(indeks, opsi = {}) {
  if (indeks < 0 || indeks >= dataNabi.length) return;

  const { gulir = true, animasi = true, arah } = opsi;
  const arahFlip = arah || (indeks < indeksNabiAktif ? 'sebelumnya' : 'berikutnya');

  indeksNabiAktif = indeks;

  const nabi = dataNabi[indeks];
  const seksiBuku = document.getElementById('seksi-buku');

  // 1. Tampilkan Halaman Kiri (Profil & Mukjizat)
  document.getElementById('buku-nomor').textContent = `Nabi Ke-${nabi.id} dari 25 ${nabi.ululAzmi ? '(★ Ulul Azmi)' : ''}`;
  document.getElementById('buku-arab').textContent = nabi.arabic;
  document.getElementById('buku-nama').textContent = nabi.name;
  document.getElementById('buku-gelar').textContent = nabi.title;
  document.getElementById('buku-kaum').textContent = nabi.kaum;
  document.getElementById('buku-usia').textContent = nabi.usia;
  document.getElementById('buku-era').textContent = nabi.era;

  const daftarMukjizat = document.getElementById('buku-mukjizat');
  daftarMukjizat.innerHTML = nabi.mukjizat.map(m => `<li>${m}</li>`).join('');

  // 2. Tampilkan Halaman Kanan
  const elKisah = document.getElementById('buku-kisah');
  if (cacheKisahApi.has(nabi.id)) {
    elKisah.textContent = cacheKisahApi.get(nabi.id);
  } else {
    elKisah.textContent = 'Memuat kisah dari API...';
    ambilKisahDariApi(nabi).then(teksKisah => {
      // Pastikan user belum berpindah ke nabi lain saat fetch selesai
      if (indeksNabiAktif === indeks) {
        elKisah.textContent = teksKisah;
        elKisah.scrollTop = 0;
      }
    });
  }
  document.getElementById('buku-ayat').textContent = nabi.ayat;
  document.getElementById('buku-hikmah').textContent = `Hikmah: ${nabi.hikmah}`;
  document.getElementById('buku-indikator').textContent = `Kitab Nabi: ${nabi.name} (${nabi.id}/25)`;

  perbaruiTombolNavigasiBuku(indeks);

  // 3. Tampilkan seksi buku dan jalankan animasi 3D
  if (seksiBuku) {
    seksiBuku.style.display = 'block';
    if (animasi) animasiBalikHalaman(arahFlip);
    if (gulir) seksiBuku.scrollIntoView({ behavior: 'smooth' });
  }
}

// Fungsi ganti ke nabi sebelumnya atau berikutnya
function gantiHalaman(arah) {
  if (arah === 'sebelumnya' && indeksNabiAktif > 0) {
    bukaBuku(indeksNabiAktif - 1, { gulir: false, animasi: true, arah: 'sebelumnya' });
  } else if (arah === 'berikutnya' && indeksNabiAktif < dataNabi.length - 1) {
    bukaBuku(indeksNabiAktif + 1, { gulir: false, animasi: true, arah: 'berikutnya' });
  }
}

// Fungsi menutup buku
function tutupBuku() {
  const seksiBuku = document.getElementById('seksi-buku');
  if (seksiBuku) seksiBuku.style.display = 'none';

  const katalog = document.getElementById('katalog');
  if (katalog) katalog.scrollIntoView({ behavior: 'smooth' });
}

/* --------------------------------------------------------------------
   4. PENCARIAN & FILTER KATALOG
   -------------------------------------------------------------------- */
function inisialisasiPencarianDanFilter() {
  const inputCari = document.getElementById('input-cari');
  const btnResetCari = document.getElementById('btn-reset-cari');
  const selectEra = document.getElementById('filter-era');
  const btnSemua = document.getElementById('filter-semua');
  const btnUlulAzmi = document.getElementById('filter-ululazmi');

  let filterAktif = 'semua';

  function filterData() {
    const kataKunci = inputCari ? inputCari.value.toLowerCase().trim() : '';
    const eraAktif = selectEra ? selectEra.value : 'semua';

    if (btnResetCari) {
      btnResetCari.style.display = kataKunci.length > 0 ? 'inline-block' : 'none';
    }

    const hasilFilter = dataNabi.filter(nabi => {
      const cocokKategori = filterAktif === 'semua' || (filterAktif === 'ululazmi' && nabi.ululAzmi);
      const cocokEra = eraAktif === 'semua' || nabi.era === eraAktif;
      const cocokKata = nabi.name.toLowerCase().includes(kataKunci) || 
                        nabi.kaum.toLowerCase().includes(kataKunci) ||
                        nabi.title.toLowerCase().includes(kataKunci);
      return cocokKategori && cocokEra && cocokKata;
    });

    tampilkanKatalogNabi(hasilFilter);
  }

  if (inputCari) {
    inputCari.addEventListener('input', filterData);
  }

  if (btnResetCari && inputCari) {
    btnResetCari.addEventListener('click', () => {
      inputCari.value = '';
      filterData();
      inputCari.focus();
    });
  }

  if (selectEra) {
    selectEra.addEventListener('change', filterData);
  }

  if (btnSemua) {
    btnSemua.addEventListener('click', () => {
      filterAktif = 'semua';
      btnSemua.classList.add('aktif');
      if (btnUlulAzmi) btnUlulAzmi.classList.remove('aktif');
      filterData();
    });
  }

  if (btnUlulAzmi) {
    btnUlulAzmi.addEventListener('click', () => {
      filterAktif = 'ululazmi';
      btnUlulAzmi.classList.add('aktif');
      if (btnSemua) btnSemua.classList.remove('aktif');
      filterData();
    });
  }
}

/* --------------------------------------------------------------------
   5. MODUL QUIZ INTERAKTIF 25 NABI & RASUL
   -------------------------------------------------------------------- */
const bankSoalQuiz = [
  {
    soal: "Siapakah nabi yang dianugerahi julukan 'Abul Basyar' (Bapak Seluruh Manusia)?",
    opsi: ["Nabi Nuh A.S.", "Nabi Adam A.S.", "Nabi Ibrahim A.S.", "Nabi Idris A.S."],
    jawaban: 1,
    pembahasan: "Nabi Adam A.S. adalah manusia dan nabi pertama yang diciptakan Allah SWT dari sari pati tanah."
  },
  {
    soal: "Nabi yang pertama kali memelopori kemampuan menulis dengan pena dan menjahit pakaian adalah...",
    opsi: ["Nabi Idris A.S.", "Nabi Shaleh A.S.", "Nabi Hud A.S.", "Nabi Syits"],
    jawaban: 0,
    pembahasan: "Nabi Idris A.S. dikaruniai Allah kecerdasan luar biasa, menjadi pelopor literasi menulis dengan pena, ilmu falak (astronomi), dan membuat pakaian."
  },
  {
    soal: "Di antara para nabi berikut, manakah yang BUKAN termasuk dalam 5 Rasul penerima gelar Ulul Azmi?",
    opsi: ["Nabi Nuh A.S.", "Nabi Musa A.S.", "Nabi Daud A.S.", "Nabi Isa A.S."],
    jawaban: 2,
    pembahasan: "5 Rasul Ulul Azmi adalah Nabi Nuh A.S., Ibrahim A.S., Musa A.S., Isa A.S., dan Muhammad S.A.W. Nabi Daud A.S. adalah rasul penerima Zabur namun bukan Ulul Azmi."
  },
  {
    soal: "Nabi yang membangun bahtera raksasa untuk menyelamatkan orang-orang beriman dari bencana banjir bandang dahsyat adalah...",
    opsi: ["Nabi Yunus A.S.", "Nabi Hud A.S.", "Nabi Nuh A.S.", "Nabi Luth A.S."],
    jawaban: 2,
    pembahasan: "Nabi Nuh A.S. berdakwah selama 950 tahun dengan ketabahan luar biasa, kemudian diperintahkan membuat bahtera di atas bukit."
  },
  {
    soal: "Nabi yang selamat dari kobaran api raksasa yang dinyalakan oleh Raja Namrud karena api diperintahkan menjadi dingin adalah...",
    opsi: ["Nabi Ibrahim A.S.", "Nabi Ismail A.S.", "Nabi Ya'qub A.S.", "Nabi Yusuf A.S."],
    jawaban: 0,
    pembahasan: "Allah SWT berfirman: 'Wahai api! Jadilah dingin dan selamatkanlah Ibrahim!' (QS. Al-Anbiya: 69)."
  },
  {
    soal: "Nabi yang dengan tulus dan ikhlas bersedia disembelih oleh ayahnya demi menaati perintah wahyu Allah adalah...",
    opsi: ["Nabi Ishaq A.S.", "Nabi Ismail A.S.", "Nabi Yusuf A.S.", "Nabi Yahya A.S."],
    jawaban: 1,
    pembahasan: "Nabi Ismail A.S. (Dzabihullah) menunjukkan ketaatan mutlak kepada perintah Allah sebelum digantikan dengan sembelihan hewan kurban yang besar."
  },
  {
    soal: "Nabi yang dianugerahi ketampanan luar biasa, kemampuan menafsirkan mimpi, dan menjadi bendahara negeri Mesir adalah...",
    opsi: ["Nabi Yusuf A.S.", "Nabi Harun A.S.", "Nabi Daud A.S.", "Nabi Sulaiman A.S."],
    jawaban: 0,
    pembahasan: "Kisah Nabi Yusuf A.S. diabadikan dalam Al-Qur'an sebagai Ahsanul Qashash (Kisah Terbaik), menggambarkan perjalanan dari sumur hingga istana Mesir."
  },
  {
    soal: "Nabi yang menjadi teladan kesabaran tertinggi saat diuji dengan penyakit berat, kehilangan harta, dan wafatnya anak-anaknya adalah...",
    opsi: ["Nabi Zakariya A.S.", "Nabi Ayyub A.S.", "Nabi Dzulkifli A.S.", "Nabi Syu'aib A.S."],
    jawaban: 1,
    pembahasan: "Nabi Ayyub A.S. senantiasa berzikir dan bersyukur dalam derita hingga Allah menyembuhkan penyakitnya dan melipatgandakan kembali nikmat-Nya."
  },
  {
    soal: "Nabi yang memiliki mukjizat tongkat yang dapat membelah Laut Merah saat dikejar oleh bala tentara Fir'aun adalah...",
    opsi: ["Nabi Musa A.S.", "Nabi Harun A.S.", "Nabi Isa A.S.", "Nabi Syu'aib A.S."],
    jawaban: 0,
    pembahasan: "Nabi Musa A.S. (Kalimullah) memukulkan tongkatnya ke laut atas izin Allah sehingga Laut Merah terbelah menjadi jalan kering bagi Bani Israil."
  },
  {
    soal: "Nabi yang dianugerahi kitab Zabur, bersuara merdu saat bertasbih, serta mampu melunakkan besi dengan tangan kosong adalah...",
    opsi: ["Nabi Sulaiman A.S.", "Nabi Daud A.S.", "Nabi Ilyas A.S.", "Nabi Zakariya A.S."],
    jawaban: 1,
    pembahasan: "Nabi Daud A.S. menerima kitab Zabur dan memiliki mukjizat melunakkan besi untuk membuat baju zirah pelindung yang kokoh."
  },
  {
    soal: "Nabi yang dianugerahi kerajaan agung dan mampu berkomunikasi dengan binatang, mengendalikan angin, serta menundukkan jin adalah...",
    opsi: ["Nabi Daud A.S.", "Nabi Sulaiman A.S.", "Nabi Yunus A.S.", "Nabi Zakariya A.S."],
    jawaban: 1,
    pembahasan: "Nabi Sulaiman A.S. berdoa meminta kerajaan yang tidak dimiliki siapa pun setelahnya, dan dianugerahi kepahaman atas bahasa semut dan burung hud-hud."
  },
  {
    soal: "Nabi yang sempat ditelan oleh ikan paus besar (Nun) di lautan luas dan selamat setelah bertasbih memohon ampun adalah...",
    opsi: ["Nabi Ilyas A.S.", "Nabi Yunus A.S.", "Nabi Yahya A.S.", "Nabi Shaleh A.S."],
    jawaban: 1,
    pembahasan: "Nabi Yunus A.S. memanjatkan doa: 'Laa ilaaha illaa Anta, subhaanaka innii kuntu minadz-dzaalimiin' di dalam kegelapan perut ikan paus hingga diselamatkan."
  },
  {
    soal: "Nabi yang dilahirkan tanpa seorang ayah dari rahim Maryam dan dapat berbicara sejak masih dalam buaian adalah...",
    opsi: ["Nabi Yahya A.S.", "Nabi Isa A.S.", "Nabi Zakariya A.S.", "Nabi Syits"],
    jawaban: 1,
    pembahasan: "Nabi Isa A.S. (Ruhullah) diciptakan melalui kalimat Allah kepada Maryam binti Imran dan dianugerahi kitab Injil serta mukjizat menyembuhkan orang buta dan kusta."
  },
  {
    soal: "Nabi yang dijuluki 'Khatibul Anbiya' (Juru Bicara Para Nabi) karena kefasihannya menasihati kaumnya yang curang dalam timbangan adalah...",
    opsi: ["Nabi Syu'aib A.S.", "Nabi Hud A.S.", "Nabi Luth A.S.", "Nabi Harun A.S."],
    jawaban: 0,
    pembahasan: "Nabi Syu'aib A.S. diutus kepada kaum Madyan dan Ashabul Aikah yang terkenal sering mengurangi takaran dan timbangan dalam berniaga."
  },
  {
    soal: "Mukjizat terbesar yang diturunkan kepada Nabi Muhammad S.A.W. yang abadi sepanjang masa adalah...",
    opsi: ["Membelah bulan menjadi dua", "Air memancar dari jari-jemari", "Kitab Suci Al-Qur'an", "Peristiwa Isra dan Mi'raj"],
    jawaban: 2,
    pembahasan: "Al-Qur'an Al-Karim adalah mukjizat agung nan abadi yang keasliannya dijamin langsung oleh Allah SWT hingga hari akhir zaman."
  },
  {
    soal: "Nabi yang diutus kepada Kaum 'Ad dan selamat dari azab angin topan sangat dingin selama 7 malam 8 hari adalah...",
    opsi: ["Nabi Shaleh A.S.", "Nabi Hud A.S.", "Nabi Luth A.S.", "Nabi Nuh A.S."],
    jawaban: 1,
    pembahasan: "Nabi Hud A.S. berdakwah kepada Kaum 'Ad yang bertubuh perkasa dan sombong, hingga Allah membinasakan kaum kafir dengan angin topan dingin."
  },
  {
    soal: "Mukjizat Nabi Shaleh A.S. yang muncul dari batu karang atas permintaan Kaum Tsamud adalah...",
    opsi: ["Tongkat menjadi ular", "Unta betina yang air susunya mencukupi warga", "Sumur air jernih di padang pasir", "Burung yang hidup kembali"],
    jawaban: 1,
    pembahasan: "Allah mengeluarkan unta betina mukjizat dari celah batu cadas untuk Kaum Tsamud, namun orang-orang zalim justru membunuhnya."
  },
  {
    soal: "Nabi yang diutus kepada penduduk negeri Sadum dan diselamatkan Allah dari hujan batu belerang adalah...",
    opsi: ["Nabi Luth A.S.", "Nabi Ishaq A.S.", "Nabi Ya'qub A.S.", "Nabi Harun A.S."],
    jawaban: 0,
    pembahasan: "Nabi Luth A.S. mengajak penduduk Sadum meninggalkan kemaksiatan dan menjaga kesucian fitrah manusia sebelum kota itu dibalikkan oleh azab Allah."
  },
  {
    soal: "Siapakah putra Nabi Ibrahim A.S. bersama Sarah yang kelak menurunkan para nabi dari kalangan Bani Israil?",
    opsi: ["Nabi Ismail A.S.", "Nabi Ishaq A.S.", "Nabi Luth A.S.", "Nabi Syu'aib A.S."],
    jawaban: 1,
    pembahasan: "Nabi Ishaq A.S. adalah putra Nabi Ibrahim A.S. dari Siti Sarah yang menurunkan Nabi Ya'qub A.S. serta silsilah para nabi Bani Israil."
  },
  {
    soal: "Nabi yang memiliki gelar 'Israil' (Hamba Pilihan Allah) dan merupakan ayah dari 12 suku Bani Israil adalah...",
    opsi: ["Nabi Ishaq A.S.", "Nabi Ya'qub A.S.", "Nabi Yusuf A.S.", "Nabi Musa A.S."],
    jawaban: 1,
    pembahasan: "Nabi Ya'qub A.S. bergelar Israil; dari kedua belas putranya (termasuk Nabi Yusuf A.S.) lahirlah dua belas suku Bani Israil."
  },
  {
    soal: "Siapakah nabi yang mendampingi Nabi Musa A.S. berdakwah di hadapan Fir'aun karena kefasihan lisannya?",
    opsi: ["Nabi Harun A.S.", "Nabi Syu'aib A.S.", "Nabi Dzulkifli A.S.", "Nabi Ilyas A.S."],
    jawaban: 0,
    pembahasan: "Allah mengabulkan doa Nabi Musa A.S. dengan mengangkat saudaranya, Nabi Harun A.S., sebagai pendamping dan juru bicara dalam berdakwah kepada Fir'aun."
  },
  {
    soal: "Nabi yang dikenal memiliki kesabaran luar biasa dalam menepati janji berpuasa di siang hari dan beribadah di malam hari saat memimpin rakyatnya adalah...",
    opsi: ["Nabi Ayyub A.S.", "Nabi Dzulkifli A.S.", "Nabi Daud A.S.", "Nabi Yahya A.S."],
    jawaban: 1,
    pembahasan: "Nabi Dzulkifli A.S. (Basyar) mendapat gelar Dzulkifli karena kesanggupan dan keteguhannya menepati amanah serta janji kepemimpinan yang adil."
  },
  {
    soal: "Nabi yang berdakwah kepada penduduk Ba'labak yang menyembah berhala bernama Ba'al adalah...",
    opsi: ["Nabi Ilyas A.S.", "Nabi Yunus A.S.", "Nabi Zakariya A.S.", "Nabi Shaleh A.S."],
    jawaban: 0,
    pembahasan: "Nabi Ilyas A.S. diutus kepada Bani Israil di wilayah Ba'labak yang menyimpang menyembah patung berhala Ba'al."
  },
  {
    soal: "Siapakah nabi yang merupakan anak angkat sekaligus penerus dakwah Nabi Ilyas A.S.?",
    opsi: ["Nabi Yahya A.S.", "Nabi Ilyasa' A.S.", "Nabi Dzulkifli A.S.", "Nabi Harun A.S."],
    jawaban: 1,
    pembahasan: "Nabi Ilyasa' A.S. meneruskan risalah Nabi Ilyas A.S. dalam membimbing Bani Israil kembali ke jalan tauhid."
  },
  {
    soal: "Nabi yang berdoa memohon keturunan di usia senja saat merawat Maryam di Baitul Maqdis, lalu dikaruniai putra bernama Yahya adalah...",
    opsi: ["Nabi Imran", "Nabi Zakariya A.S.", "Nabi Ishaq A.S.", "Nabi Ibrahim A.S."],
    jawaban: 1,
    pembahasan: "Nabi Zakariya A.S. terus berdoa dengan penuh harap hingga Allah mengaruniakan Nabi Yahya A.S. meskipun beliau dan istrinya telah berusia lanjut."
  },
  {
    soal: "Nabi yang dikenal sebagai pemuda suci penuh kasih sayang, tidak pernah berbuat dosa, dan berani menegur penguasa zalim hingga wafat syahid adalah...",
    opsi: ["Nabi Yahya A.S.", "Nabi Isa A.S.", "Nabi Yusuf A.S.", "Nabi Ismail A.S."],
    jawaban: 0,
    pembahasan: "Nabi Yahya A.S. sejak kecil dianugerahi hikmah, keteguhan hati, dan keberanian membela syariat Allah di hadapan penguasa yang melanggar hukum."
  },
  {
    soal: "Manakah daftar 5 Rasul Ulul Azmi yang paling tepat?",
    opsi: [
      "Adam, Idris, Nuh, Ibrahim, Muhammad",
      "Nuh, Ibrahim, Musa, Isa, Muhammad",
      "Nuh, Hud, Ibrahim, Yusuf, Muhammad",
      "Ibrahim, Ismail, Musa, Daud, Sulaiman"
    ],
    jawaban: 1,
    pembahasan: "Lima Rasul Ulul Azmi yang memiliki keteguhan hati luar biasa adalah Nabi Nuh A.S., Ibrahim A.S., Musa A.S., Isa A.S., dan Muhammad S.A.W."
  },
  {
    soal: "Nabi yang bersama ayahnya membangun kembali Ka'bah Baitullah dan menemukan mata air Zamzam saat masih bayi adalah...",
    opsi: ["Nabi Ishaq A.S.", "Nabi Ismail A.S.", "Nabi Ya'qub A.S.", "Nabi Idris A.S."],
    jawaban: 1,
    pembahasan: "Nabi Ismail A.S. adalah putra Nabi Ibrahim A.S. bersama Siti Hajar; di bawah kakinya memancar air Zamzam dan kelak beliau membantu membangun Ka'bah."
  },
  {
    soal: "Kitab suci yang diturunkan kepada Nabi Musa A.S. sebagai pedoman bagi Bani Israil adalah...",
    opsi: ["Kitab Zabur", "Kitab Taurat", "Kitab Injil", "Suhuf Ibrahim"],
    jawaban: 1,
    pembahasan: "Kitab Taurat diturunkan kepada Nabi Musa A.S. di Bukit Sinai (Thur Sina) sebagai petunjuk dan hukum bagi Bani Israil."
  },
  {
    soal: "Siapakah nabi pertama yang diberi kemampuan membaca rasi bintang (ilmu falak) dan diangkat Allah ke tempat yang tinggi?",
    opsi: ["Nabi Adam A.S.", "Nabi Idris A.S.", "Nabi Nuh A.S.", "Nabi Sulaiman A.S."],
    jawaban: 1,
    pembahasan: "Nabi Idris A.S. dikenal sebagai pelopor literasi, ilmu falak, serta diangkat oleh Allah SWT ke martabat yang tinggi (QS. Maryam: 56-57)."
  }
];

let soalAktifQuiz = [];
let indeksSoalQuiz = 0;
let skorQuiz = 0;
let jawabanBenarCount = 0;
let jawabanSalahCount = 0;
let sudahMenjawabQuiz = false;

function mulaiQuiz() {
  // Acak menggunakan Fisher-Yates shuffle lalu ambil 10 soal
  const bankAcak = [...bankSoalQuiz];
  for (let i = bankAcak.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bankAcak[i], bankAcak[j]] = [bankAcak[j], bankAcak[i]];
  }
  soalAktifQuiz = bankAcak.slice(0, 10);
  
  indeksSoalQuiz = 0;
  skorQuiz = 0;
  jawabanBenarCount = 0;
  jawabanSalahCount = 0;
  sudahMenjawabQuiz = false;

  // Atur tampilan layar panel
  document.getElementById('quiz-layar-mulai').style.display = 'none';
  document.getElementById('quiz-layar-hasil').style.display = 'none';
  document.getElementById('quiz-layar-soal').style.display = 'block';

  tampilkanSoalQuiz();
}

function tampilkanSoalQuiz() {
  sudahMenjawabQuiz = false;
  const soalSekarang = soalAktifQuiz[indeksSoalQuiz];
  const totalSoal = soalAktifQuiz.length;

  // Update header progres
  document.getElementById('quiz-nomor-soal').textContent = `Soal ${indeksSoalQuiz + 1} dari ${totalSoal}`;
  document.getElementById('quiz-skor-live').textContent = `Skor: ${skorQuiz}`;

  // Update progress bar
  const persenProgres = ((indeksSoalQuiz + 1) / totalSoal) * 100;
  document.getElementById('quiz-progress-bar').style.width = `${persenProgres}%`;

  // Update teks pertanyaan
  document.getElementById('quiz-teks-soal').textContent = soalSekarang.soal;

  // Render opsi jawaban A, B, C, D
  const wadahOpsi = document.getElementById('quiz-opsi-jawaban');
  const labelHuruf = ['A', 'B', 'C', 'D'];
  wadahOpsi.innerHTML = soalSekarang.opsi.map((opsiTeks, idx) => `
    <button class="btn-opsi-quiz" id="opsi-quiz-${idx}" onclick="pilihJawabanQuiz(${idx})">
      <span class="huruf-opsi">${labelHuruf[idx]}</span>
      <span>${opsiTeks}</span>
    </button>
  `).join('');

  // Sembunyikan box pembahasan & tombol berikutnya
  const elPembahasan = document.getElementById('quiz-pembahasan');
  elPembahasan.style.display = 'none';
  
  const btnNext = document.getElementById('btn-soal-berikutnya');
  btnNext.style.display = 'none';
  btnNext.textContent = (indeksSoalQuiz === totalSoal - 1) ? 'Lihat Hasil Akhir 🏆' : 'Soal Selanjutnya →';
}

function pilihJawabanQuiz(indeksDipilih) {
  if (sudahMenjawabQuiz) return;
  sudahMenjawabQuiz = true;

  const soalSekarang = soalAktifQuiz[indeksSoalQuiz];
  const apakahBenar = (indeksDipilih === soalSekarang.jawaban);

  // Nonaktifkan semua tombol opsi agar tidak bisa diklik berulang
  const semuaTombol = document.querySelectorAll('.btn-opsi-quiz');
  semuaTombol.forEach(btn => btn.disabled = true);

  // Beri warna visual status jawaban
  const btnDipilih = document.getElementById(`opsi-quiz-${indeksDipilih}`);
  const btnKunci = document.getElementById(`opsi-quiz-${soalSekarang.jawaban}`);

  if (apakahBenar) {
    skorQuiz += 10;
    jawabanBenarCount++;
    if (btnDipilih) btnDipilih.classList.add('benar');
  } else {
    jawabanSalahCount++;
    if (btnDipilih) btnDipilih.classList.add('salah');
    if (btnKunci) btnKunci.classList.add('benar');
  }

  // Update skor live
  document.getElementById('quiz-skor-live').textContent = `Skor: ${skorQuiz}`;

  // Tampilkan pembahasan detail
  const elPembahasan = document.getElementById('quiz-pembahasan');
  const elStatus = document.getElementById('pembahasan-status');
  const elTeks = document.getElementById('pembahasan-teks');

  elStatus.textContent = apakahBenar ? '✓ Jawaban Tepat!' : '✕ Jawaban Kurang Tepat';
  elStatus.className = `pembahasan-status ${apakahBenar ? 'tepat' : 'keliru'}`;
  elTeks.textContent = soalSekarang.pembahasan;
  elPembahasan.style.display = 'block';

  // Tampilkan tombol lanjut
  document.getElementById('btn-soal-berikutnya').style.display = 'inline-block';
}

function soalBerikutnya() {
  if (indeksSoalQuiz < soalAktifQuiz.length - 1) {
    indeksSoalQuiz++;
    tampilkanSoalQuiz();
  } else {
    selesaiQuiz();
  }
}

function selesaiQuiz() {
  document.getElementById('quiz-layar-soal').style.display = 'none';
  const layarHasil = document.getElementById('quiz-layar-hasil');
  layarHasil.style.display = 'block';

  document.getElementById('hasil-angka-skor').textContent = skorQuiz;
  document.getElementById('hasil-total-benar').textContent = jawabanBenarCount;
  document.getElementById('hasil-total-salah').textContent = jawabanSalahCount;

  const elIkon = document.getElementById('hasil-ikon');
  const elPredikat = document.getElementById('hasil-predikat');
  const elPesan = document.getElementById('hasil-pesan');

  if (skorQuiz === 100) {
    elIkon.textContent = '🏆';
    elPredikat.textContent = 'Mumtaz (Sempurna & Istimewa)';
    elPesan.textContent = 'Maa Syaa Allah! Pengetahuanmu tentang sejarah 25 Nabi dan Rasul sangat sempurna!';
  } else if (skorQuiz >= 70) {
    elIkon.textContent = '🌟';
    elPredikat.textContent = 'Jayyid Jiddan (Sangat Bagus)';
    elPesan.textContent = 'Bagus sekali! Wawasan sirah kenabianmu sudah sangat baik dan memahami intisari perjuangan para nabi.';
  } else if (skorQuiz >= 50) {
    elIkon.textContent = '📖';
    elPredikat.textContent = 'Jayyid (Cukup Baik)';
    elPesan.textContent = 'Sudah cukup memahami dasar-dasar kisah para nabi. Buka kembali Kitab Kisah 3D untuk menambah wawasanmu!';
  } else {
    elIkon.textContent = '🌱';
    elPredikat.textContent = 'Perlu Belajar Lagi';
    elPesan.textContent = 'Jangan berkecil hati! Mempelajari sejarah para nabi adalah ibadah dan bekal hikmah yang berharga. Yuk coba lagi!';
  }

  layarHasil.scrollIntoView({ behavior: 'smooth' });
}

function inisialisasiNavigasiUX() {
  const btnMenuMobile = document.getElementById('btn-menu-mobile');
  const navMenu = document.getElementById('nav-menu');
  const btnKeAtas = document.getElementById('btn-ke-atas');

  if (btnMenuMobile && navMenu) {
    btnMenuMobile.addEventListener('click', () => {
      const terbuka = navMenu.classList.toggle('terbuka');
      btnMenuMobile.setAttribute('aria-expanded', String(terbuka));
      btnMenuMobile.textContent = terbuka ? '✕' : '☰';
    });

    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('terbuka');
        btnMenuMobile.setAttribute('aria-expanded', 'false');
        btnMenuMobile.textContent = '☰';
      });
    });
  }

  if (btnKeAtas) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 350) {
        btnKeAtas.classList.add('tampil');
      } else {
        btnKeAtas.classList.remove('tampil');
      }
    });

    btnKeAtas.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* --------------------------------------------------------------------
   6. INISIALISASI SAAT HALAMAN SELESAI DIMUAT
   -------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  jalankanJamRealtime();
  tampilkanKatalogNabi();
  inisialisasiPencarianDanFilter();
  inisialisasiNavigasiUX();
  
  // Pastikan tombol atau tautan yang mengarah ke buku selalu menampilkan seksi buku
  document.querySelectorAll('a[href="#seksi-buku"]').forEach(tautan => {
    tautan.addEventListener('click', () => {
      const seksiBuku = document.getElementById('seksi-buku');
      if (seksiBuku) seksiBuku.style.display = 'block';
    });
  });

  // Tampilkan buku pertama (Nabi Adam) sebagai demo awal tanpa auto-scroll
  bukaBuku(0, { gulir: false, animasi: false });

  // Navigasi keyboard (Panah Kiri / Kanan) untuk membalik halaman buku
  document.addEventListener('keydown', (event) => {
    const tagAktif = document.activeElement ? document.activeElement.tagName : '';
    if (tagAktif === 'INPUT' || tagAktif === 'TEXTAREA') return;

    const seksiBuku = document.getElementById('seksi-buku');
    if (!seksiBuku || seksiBuku.style.display === 'none') return;

    if (event.key === 'ArrowLeft') {
      gantiHalaman('sebelumnya');
    } else if (event.key === 'ArrowRight') {
      gantiHalaman('berikutnya');
    }
  });
});
