# Panduan pasang dashboard kokurikulum

## 1. Aktifkan simpanan OPR dan PAJSK

Tanpa langkah ini, pengurusan berjalan dalam mod demo dan rekod hanya ada dalam satu pelayar. Gunakan akaun Google sekolah, kerana rekod dan gambar disimpan dalam Drive akaun itu.

1. Cipta satu Google Sheet kosong, contohnya "Rekod OPR dan PAJSK". **Jangan** kongsi Sheet ini kepada umum.
2. Buka **Extensions > Apps Script**. Padam kod sedia ada, kemudian tampal semua isi `apps-script/Code.gs` dan simpan.
3. Buka **Project Settings > Script properties**. Tambah property bernama `PIN` dengan nilai PIN guru (sekurang-kurangnya 6 aksara, elakkan nombor mudah seperti 123456).
4. Kembali ke Editor, pilih fungsi `sediakan` dan klik **Run**. Google akan meminta kebenaran untuk Sheet dan Drive. Tab `OPR` dan `PAJSK` akan muncul dalam Sheet.
5. Klik **Deploy > New deployment**, pilih **Web app**, kemudian tetapkan:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Salin URL yang berakhir dengan `/exec`. Dalam `js/config.js`, tampal pada `api: ''`.
7. Buka dashboard, klik **OPR**, masukkan PIN dan simpan satu rekod percubaan. Pastikan rekod itu muncul dalam Sheet.

Jika `Code.gs` diubah kemudian, pilih **Deploy > Manage deployments > Edit > New version** supaya URL kekal sama.

## 2. Pautan button melalui Google Sheet

1. Muat naik `templat-pautan.xlsx` ke Google Drive dan kongsi sebagai "Anyone with the link", Viewer.
2. Salin ID helaian (teks antara `/d/` dan `/edit`) ke `sheetPautan` dalam `js/config.js`.
3. Selepas itu, klien hanya perlu tampal pautan dalam helaian tersebut.

## 3. Letak online

Muat naik semua fail dan folder ke mana-mana hosting laman statik, dengan `index.html` di peringkat paling atas. Folder `apps-script`, fail panduan ini dan templat tidak perlu dimuat naik.

## 4. Tukar tahun baharu

Dalam `js/config.js`, tukar `tahun`, `takwim`, ID helaian kehadiran dan `gid` setiap unit. Untuk OPR dan PAJSK, cipta Google Sheet baharu dan ulang bahagian 1 supaya rekod tahun lama kekal berasingan.

## 5. Tukar rupa (untuk pembangun)

Gaya dibina dengan Tailwind CSS. Ubah `src/gaya.css` atau kelas dalam HTML, kemudian jalankan `npm install` (sekali sahaja) dan `npm run build`. Hasilnya ditulis ke `css/gaya.css`. Jangan ubah `css/gaya.css` terus.

Untuk letak online, folder `src`, `node_modules` serta fail `package.json` dan `package-lock.json` tidak perlu dimuat naik.

## Perkara penting

- Semua guru berkongsi satu PIN, dan sesiapa yang ada PIN boleh melihat, mengubah dan memadam semua rekod. Tukar PIN dalam Script properties jika ia tersebar.
- Rekod yang dipadam masih ada dalam Sheet. Kosongkan lajur `dipadam` untuk memulihkannya.
- Gambar OPR kekal peribadi dalam folder Drive "Gambar OPR Kokurikulum".
- Skema PAJSK berada di bahagian `pajsk` dalam `js/config.js`. Sahkan dengan garis panduan KPM semasa. Dashboard ini tidak menghantar markah ke sistem KPM.
