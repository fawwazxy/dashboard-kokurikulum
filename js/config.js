/* ============================================================
   TETAPAN DASHBOARD
   Semua yang perlu ditukar setiap tahun ada dalam fail ini.
   ============================================================ */
const CONFIG = {
  sekolah: 'SK Sungai Ramal Dalam',
  tajuk: 'Dashboard Kokurikulum SK Sungai Ramal Dalam 2027',

  /* Tahun data: mesti sama dengan tahun dalam "takwim" dan helaian "kehadiran" di bawah.
     Tukar kepada 2027 hanya selepas takwim dan helaian 2027 dimasukkan. */
  tahun: 2026,

  /* Google Sheet untuk urus pautan button tanpa sentuh kod.
     1. Muat naik templat-pautan.xlsx ke Google Drive.
     2. Share: "Anyone with the link" sebagai Viewer.
     3. Tampal ID helaian di sini (teks panjang antara /d/ dan /edit).
     Selagi kosong, dashboard guna pautan dalam senarai "butang" di bawah. */
  sheetPautan: '',

  /* Simpanan OPR dan PAJSK: URL Web app daripada Apps Script (berakhir dengan /exec).
     Selagi kosong, pengurusan berjalan dalam MOD DEMO dan rekod hanya ada dalam pelayar itu.
     Pautan yang diubah di "Manage Links" juga disimpan di sini. Rujuk PANDUAN-PASANG.md. */
  api: 'https://script.google.com/macros/s/AKfycbxauYGUQkxVj-CqHkIo0MQZqBfduMcdlKzGNBl6Q7TqxbNFYh-FRN8xQrerfQ6A_bKF/exec',

  /* Pemarkahan PAJSK. Semak dengan garis panduan KPM semasa sebelum digunakan. */
  pajsk: {
    perjumpaan: 12,
    maks: { jawatan: 10, peringkat: 20, komitmen: 10, khidmat: 10, pencapaian: 20 },
    kehadiran: [[100, 40], [90, 36], [80, 32], [70, 28], [60, 24], [50, 22], [40, 18], [30, 16], [20, 12], [10, 8], [0.01, 4]],
    ekMaks: 10,
    gred: [[80, 'A', 'Cemerlang'], [60, 'B', 'Kepujian'], [40, 'C', 'Baik'], [20, 'D', 'Kurang memuaskan'], [0, 'E', 'Tidak memuaskan']],
  },

  /* Pilihan dropdown "Tajuk aktiviti" di halaman Laporan perjumpaan. Tambah atau buang ikut keperluan.
     Aktiviti yang ada dalam takwim dan "Mesyuarat Agung" dimasukkan sendiri. */
  aktiviti: {
    UB: ['Kawad kaki', 'Ikatan dan simpulan', 'Memasang dan membuka khemah', 'Pertolongan cemas', 'Latihan kemahiran unit', 'Persediaan pertandingan', 'Ceramah atau taklimat'],
    KP: ['Kuiz', 'Bengkel', 'Ceramah atau taklimat', 'Perbincangan kumpulan', 'Projek kumpulan', 'Persediaan pertandingan', 'Lawatan'],
    SP: ['Latihan kemahiran asas', 'Latihan kecergasan', 'Taklimat peraturan permainan', 'Permainan kecil', 'Perlawanan persahabatan', 'Persediaan pertandingan'],
  },

  /* Laporan perjumpaan: masa biasa setiap sesi dan senarai elemen untuk ditanda. */
  laporan: {
    masa: { Pagi: '2:00 – 4:00 petang', Petang: '' },
    kbat: ['Pemikiran Kreatif dan Inovatif', 'Penyelesaian Masalah dan Penaakulan', 'Keupayaan Belajar', 'Kemahiran Memimpin', 'Kemahiran Dwibahasa/Komunikasi', 'Etika dan Kerohanian', 'Identiti Nasional'],
    sivik: ['Kasih Sayang', 'Kegembiraan', 'Tanggungjawab', 'Hormat-menghormati'],
    pikebm: ['Akhbar Pembuka Minda', 'Akulah Jaguh', 'Bina Kata', 'Bisik-bisik Sayang', 'Burung Tiong', 'Cakna Mata', 'Kukunci', 'Langkah Demi Langkah',
      'Chef Cilik', 'Cuit-cuit Fikir', 'Juruhebah Hari Ini', 'Fikir-fikirkan', 'Getaran Bahasa', 'Hai Haiku', 'Jika Maka', 'Jualan Langsung'],
  },

  /* pautan: ''          -> button dipaparkan sebagai "Menunggu pautan"
     pautan: '#takwim'   -> pergi ke bahagian dalam dashboard
     kehadiran: 'UB'     -> buka analisis peratus kehadiran */
  butang: [
    { bahagian: 'Utama', tajuk: 'Tugasan Setiap Guru', ikon: 'senarai', pautan: 'analisis-guru.html' },
    { bahagian: 'Utama', tajuk: 'Tugasan Keseluruhan Guru', ikon: 'orang', pautan: '' },
    { bahagian: 'Utama', tajuk: 'Takwim Kokurikulum', ikon: 'kalendar', pautan: '#takwim' },
    { bahagian: 'Utama', tajuk: 'Buku Pengurusan Kokurikulum', ikon: 'buku', pautan: '' },
    { bahagian: 'Utama', tajuk: 'One Page Report (OPR)', ikon: 'laporan', pautan: 'pengurusan.html#opr', utama: true },
    { bahagian: 'Utama', tajuk: 'PAJSK', ikon: 'pingat', pautan: 'pengurusan.html#pajsk', utama: true },
    { bahagian: 'Utama', tajuk: 'Senarai Nama Murid Menyertai Aktiviti', ikon: 'murid', pautan: '' },
    { bahagian: 'Utama', tajuk: 'Bahan Download', ikon: 'muatturun', pautan: '' },

    { bahagian: 'Aktiviti', tajuk: 'Kehadiran Unit Beruniform', ikon: 'perisai', kehadiran: 'UB' },
    { bahagian: 'Aktiviti', tajuk: 'Kehadiran Kelab dan Persatuan', ikon: 'orang', kehadiran: 'KP' },
    { bahagian: 'Aktiviti', tajuk: 'Kehadiran Sukan dan Permainan', ikon: 'piala', kehadiran: 'SP' },
    { bahagian: 'Aktiviti', tajuk: 'Infografik Aktiviti Minggu Ini', ikon: 'gambar', pautan: 'https://drive.google.com/file/d/1TbHd9GjDbxpuge2kv4smhvUyjQro58FI/view?usp=sharing' },
    { bahagian: 'Aktiviti', tajuk: 'Senarai Nama Murid Mengikut Kelas', ikon: 'murid', pautan: 'https://drive.google.com/drive/folders/1S2aPChZOAuaqW4-5yXi_fK_pdAuIOa8k?usp=sharing' },
    { bahagian: 'Aktiviti', tajuk: 'Tempat Perjumpaan Mingguan', ikon: 'lokasi', pautan: 'https://docs.google.com/document/d/1iiaHzfxBAS5TFqvlbO2q8JedKcZ2v0iL/edit?usp=sharing' },
    { bahagian: 'Aktiviti', tajuk: 'Laporan Mesyuarat Agung', ikon: 'laporan', pautan: 'https://drive.google.com/drive/folders/1HcPm14NYoTL7li43g3FqrgVNn1uQyGbN?usp=sharing' },
    { bahagian: 'Aktiviti', tajuk: 'Laporan Mingguan Semua Aktiviti', ikon: 'folder', pautan: 'https://drive.google.com/drive/folders/1vznh7fWzYG2bClUdV45aeenLoOyXiBlk?usp=sharing' },
    { bahagian: 'Aktiviti', tajuk: 'Cadangan Aktiviti Kokurikulum', ikon: 'idea', pautan: 'https://drive.google.com/file/d/1EaV_THD3GOSSCY2pv8aAHP0IqJiV52Gn/view?usp=sharing' },
    { bahagian: 'Aktiviti', tajuk: 'AJK Tertinggi Unit Kokurikulum', ikon: 'orang', pautan: 'https://drive.google.com/drive/folders/1W6Lj6h6T66GPbYn3fBTNrfibNDNkAN0d?usp=sharing' },
    { bahagian: 'Aktiviti', tajuk: 'Tarikh dan Aktiviti yang Telah Dijalankan', ikon: 'kalendar', pautan: 'https://docs.google.com/document/d/1R4HOMaVwXZuHjvjpGDUARfdWmK7LgHk7/edit?usp=sharing' },
  ],

  /* Helaian kehadiran. Setiap unit ialah satu tab; gid ada di hujung URL tab itu.
     lajur  : lajur kotak tanda sahaja (Mesyuarat Agung, 1 hingga 12). Lajur nama murid tidak dibaca.
     kepala : bilangan baris teratas sehingga baris tarikh. */
  kehadiran: {
    UB: {
      nama: 'Unit Beruniform', sheet: '1QfNE_xy68RzFNJ2LDfauRmFstRPoT-4u',
      lajur: 'D,E,F,G,H,I,J,K,L,M,N,O,P', kepala: 6,
      unit: [
        ['Bulan Sabit Merah', '1489738940'], ['Pandu Puteri Tunas', '1350758148'], ['Pengakap', '1870896290'],
        ['Puteri Islam', '460196728'], ['TKRS', '2048966337'],
      ],
    },
    KP: {
      nama: 'Kelab dan Persatuan', sheet: '1mMnzw4-kDq-rN31lqfMwxQMIeqqZrGJm',
      lajur: 'E,F,G,H,I,J,K,L,M,N,O,P,Q', kepala: 2,
      unit: [
        ['Bahasa', '411594305'], ['Inovasi', '688123662'], ['Kerjaya', '1967832385'], ['Kesenian dan Kebudayaan', '806851343'],
        ['Keusahawanan', '501556355'], ['Komputer', '1249077428'], ['NILAM', '1045324935'], ['Pendidikan Islam', '1250159112'],
        ['Perpaduan', '1191331240'], ['Rukun Negara', '1863490314'], ['SPBT', '2128905011'], ['STEM', '306290671'], ['TVPSS', '1578341252'],
      ],
    },
    SP: {
      nama: 'Sukan dan Permainan', sheet: '12HbfNdUWwTgF4fInHZdA3FERIimufD0I',
      lajur: 'E,F,G,H,I,J,K,L,M,N,O,P,Q', kepala: 2,
      unit: [
        ['Badminton', '159812989'], ['Bola Baling', '480205627'], ['Bola Jaring', '1550611063'], ['Bola Sepak dan Futsal', '1308123058'],
        ['Bola Tampar', '1252030852'], ['Catur', '946300515'], ['Hoki', '144400877'], ['Memanah', '1051534715'],
        ['Olahraga', '1095712782'], ['Sepak Takraw', '421561816'],
      ],
    },
  },

  /* Takwim rasmi: [tarikh, bilangan perjumpaan setiap kategori, catatan].
     Juga digunakan untuk menentukan bulan jika tarikh tiada dalam helaian kehadiran. Bil 0 = Mesyuarat Agung. */
  takwim: [
    ['2026-01-21', { UB: 0, KP: 0, SP: 0 }, 'Mesyuarat Agung Kokurikulum'],
    ['2026-01-28', { UB: 1 }],
    ['2026-01-30', { SP: 1 }, 'Kejohanan Merentas Desa'],
    ['2026-02-04', { KP: 1 }],
    ['2026-02-11', { SP: 2 }],
    ['2026-04-01', { UB: 2 }],
    ['2026-04-08', { KP: 2 }],
    ['2026-04-15', { SP: 3 }, 'Sukantara Sukan Super'],
    ['2026-04-22', { UB: 3 }, 'Sukan Super'],
    ['2026-04-29', { KP: 3 }],
    ['2026-05-06', { SP: 4 }],
    ['2026-05-13', { UB: 4 }],
    ['2026-05-20', { KP: 4 }],
    ['2026-06-24', { SP: 5 }],
    ['2026-06-26', { UB: 5 }, 'Perkhemahan Unit Beruniform'],
    ['2026-07-01', { KP: 5 }],
    ['2026-07-08', { SP: 6 }],
    ['2026-07-15', { KP: 6 }, 'Program Maths X-Pert'],
    ['2026-07-22', { KP: 7 }, 'Program Sentuhan Selamat'],
    ['2026-07-29', { SP: 7 }],
    ['2026-08-05', { UB: 6 }],
    ['2026-08-12', { KP: 8 }],
    ['2026-08-19', { UB: 7 }, 'Pertandingan Kemahiran Unit Beruniform'],
    ['2026-08-26', { SP: 8 }, 'Jerebu: laporan permainan tradisional'],
    ['2026-09-09', { UB: 8 }, 'Jerebu: memasang dan membuka khemah'],
    ['2026-09-12', { KP: 9, SP: 9 }],
    ['2026-09-23', { UB: 9 }],
    ['2026-09-26', { KP: 10, SP: 10 }],
    ['2026-09-30', { UB: 10 }],
    ['2026-10-07', { KP: 11 }],
    ['2026-10-21', { SP: 11 }],
    ['2026-10-24', { UB: 11, KP: 12 }],
    ['2026-10-28', { SP: 12 }],
    ['2026-10-31', { UB: 12 }],
  ],
};
