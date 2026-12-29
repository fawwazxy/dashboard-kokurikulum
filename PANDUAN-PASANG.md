# Panduan pasang dashboard kokurikulum

## 1. Aktifkan simpanan OPR, PAJSK dan pautan

Tanpa langkah ini, pengurusan berjalan dalam mod demo dan rekod hanya ada dalam satu pelayar. Gunakan akaun Google sekolah, kerana rekod dan gambar disimpan dalam Drive akaun itu.

1. Cipta satu Google Sheet kosong, contohnya "Rekod Kokurikulum". **Jangan** kongsi Sheet ini kepada umum.
2. Buka **Extensions > Apps Script**. Padam kod sedia ada, kemudian tampal semua isi `apps-script/Code.gs` dan simpan.
3. Buka **Project Settings > Script properties**. Tambah property bernama `PIN` dengan nilai PIN guru (sekurang-kurangnya 6 aksara, elakkan nombor mudah seperti 123456).
4. Kembali ke Editor, pilih fungsi `sediakan` dan klik **Run**. Google akan meminta kebenaran untuk Sheet dan Drive. Tab `OPR`, `PAJSK` dan `PAUTAN` akan muncul dalam Sheet.
5. Klik **Deploy > New deployment**, pilih **Web app**, kemudian tetapkan:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL yang berakhir dengan `/exec`. Dalam `js/config.js`, tampal pada `api: ''`.
7. Buka dashboard, klik **OPR**, masukkan PIN dan simpan satu rekod percubaan. Pastikan rekod itu muncul dalam Sheet.

Jika `Code.gs` diubah kemudian, pilih **Deploy > Manage deployments > Edit > New version** supaya URL kekal sama.

## 2. Tukar pautan button

Selepas bahagian 1 siap, klien boleh urus pautan sendiri tanpa sentuh kod:

1. Buka dashboard dan klik **Manage Links**, kemudian masukkan PIN guru.
2. Klik **Masukkan link** atau **Ubah** pada button yang dikehendaki.
3. Tampal link Google Drive dan klik **Simpan**. Semua guru akan nampak link baharu apabila dashboard dibuka semula.

Halaman yang sama boleh tambah button baharu, tukar nama button, dan sembunyikan button. Rekodnya disimpan dalam tab `PAUTAN`. Senarai pautan ini boleh dibaca umum kerana ia memang dipaparkan di dashboard. OPR dan PAJSK tetap memerlukan PIN.

Selagi bahagian 1 belum dibuat, perubahan hanya kelihatan dalam pelayar yang mengubahnya.

Cara lain tanpa Apps Script: muat naik `templat-pautan.xlsx` ke Google Drive, kongsi sebagai "Anyone with the link" (Viewer), dan salin ID helaian ke `sheetPautan` dalam `js/config.js`. Pilih satu cara sahaja.

### Laporan perjumpaan

Halaman **Laporan perjumpaan** boleh terus digunakan tanpa bahagian 1 dan tanpa PIN, kerana ia hanya mencetak. Isi terakhir, nama guru dan bilangan ahli setiap unit diingat dalam pelayar itu sahaja. Tajuk aktiviti diubah di `aktiviti`, manakala masa setiap sesi serta senarai KBAT, Sivik dan PiKeBM diubah di `laporan` dalam `js/config.js`. Tarikh diambil daripada `takwim`.

## 3. Letak online

Muat naik semua fail dan folder ke mana-mana hosting laman statik, dengan `index.html` di peringkat paling atas. Folder `apps-script`, fail panduan ini dan templat tidak perlu dimuat naik.

## 4. Tukar tahun baharu

Dalam `js/config.js`, tukar `tajuk` (nama dashboard), `tahun` (tahun data), `takwim`, ID helaian kehadiran dan `gid` setiap unit. Untuk OPR dan PAJSK, cipta Google Sheet baharu dan ulang bahagian 1 supaya rekod tahun lama kekal berasingan.

## 5. Tukar rupa (untuk pembangun)

Gaya dibina dengan Tailwind CSS. Ubah `src/gaya.css` atau kelas dalam HTML, kemudian jalankan `npm install` (sekali sahaja) dan `npm run build`. Hasilnya ditulis ke `css/gaya.css`. Jangan ubah `css/gaya.css` terus.

Untuk letak online, folder `src`, `node_modules` serta fail `package.json` dan `package-lock.json` tidak perlu dimuat naik.

## Perkara penting

- Semua guru berkongsi satu PIN, dan sesiapa yang ada PIN boleh melihat, mengubah dan memadam semua rekod. Tukar PIN dalam Script properties jika ia tersebar.
- Rekod yang dipadam masih ada dalam Sheet. Kosongkan lajur `dipadam` untuk memulihkannya.
- Gambar OPR kekal peribadi dalam folder Drive "Gambar OPR Kokurikulum".
- Skema PAJSK berada di bahagian `pajsk` dalam `js/config.js`. Sahkan dengan garis panduan KPM semasa. Dashboard ini tidak menghantar markah ke sistem KPM.
