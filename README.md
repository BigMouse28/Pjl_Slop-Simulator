# Pjl_Slop-Simulator
Game ini hasil karya orang lain, kemudian saya kembangkan sendiri dengan cara menambah, mengurangi, mengubah dan lain lain 

## AUTHOR 
@olkimolly

Akun tiktok: https://www.tiktok.com/@olkimolly

## Menjalankan game

Jalankan perintah ini dari folder proyek, lalu buka [http://127.0.0.1:8000/](http://127.0.0.1:8000/) di browser.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory PJLSlopSimulator-terpisah
```

## Struktur folder game

| Lokasi di `PJLSlopSimulator-terpisah/` | Isi |
| --- | --- |
| `index.html`, `style.css` | Struktur halaman dan tampilannya |
| `js/main.js`, `js/runtime.js` | Urutan pemuatan, input pemain, dan siklus game |
| `js/settings.js`, `js/ui/` | Pengaturan tersimpan dan tampilan menu |
| `js/simulation/`, `js/world/` | Kereta, aturan dinas, lingkungan, dan lalu lintas |
| `js/engine/`, `js/graphics/` | Mesin Three.js, pencahayaan, dan efek visual |
| `js/assets.js`, `js/audio/` | Pemuatan aset dan pemrosesan suara |
| `js/world/model-catalog.js` | Daftar model 3D dan lokasi subfoldernya |
| `assets/models/kereta/` | Model kereta, dibagi menjadi gerbong, lokomotif, dan rangkaian |
| `assets/models/{bangunan,karakter,kendaraan,lingkungan,perlintasan}/` | Model dunia game, dikelompokkan menurut jenis |
| `assets/tex/`, `assets/suara/` | Tekstur dan suara |


## Kontrol interaksi

- Arahkan bidikan ke barang dan tekan X untuk mengambilnya. Tekan X lagi atau klik kiri untuk masuk mode tata. Pratinjau mengikuti bidikan pada lantai, meja, atau dinding, dengan kisi 5 cm. Hijau berarti boleh ditaruh, merah berarti terhalang atau permukaan tidak valid. Scroll memutar bebas, Shift+scroll memutar 90°. Klik kiri mengonfirmasi dan klik kanan membatalkan sekaligus mengembalikan barang ke posisi sebelum diambil. Shift+X mengembalikan barang ke posisi awal sesi.
- Arahkan bidikan ke kursi, tekan C untuk duduk dan C lagi untuk berdiri.
- Tekan W dua kali dengan cepat, lalu tahan W untuk berlari. Lepaskan W untuk berhenti berlari. Shift tetap bisa dipakai untuk berlari.
- Tekan Spasi untuk melompat.
- Ambil cangkir atau gelas dengan X, lalu tekan H untuk minum.
- Tekan V untuk masuk atau keluar mode pukul. Tahan klik kiri untuk bersiap, lalu lepas untuk memukul NPC dalam jangkauan tangan.
- Ambil lentera atau senter dengan X, lalu tekan Q untuk menyalakan atau mematikan sorot. Senter memancarkan cahaya putih. Pada lentera, tombol 1, 2, dan 3 memilih merah, kuning, dan hijau. Tombol Q saat mode tata mengembalikan lampu ke tangan untuk digunakan.
- Tekan minus atau sama dengan untuk menurunkan atau menaikkan kecepatan kereta sebesar 10%. Slider tersedia di Pengaturan.
- Jadwal memuat 4–8 kedatangan acak per siklus 24 jam game, dengan campuran jeda pendek dan panjang. Satu siklus berlangsung 30 menit bermain aktif. Mode coba menjadwalkan hari berikutnya secara otomatis. Tombol R memanggil kereta tambahan secara manual. Cuaca berganti acak sepanjang sesi.

Kursi petugas, bangku hijau, radio, topi, senter, map kuning, sepatu, gelas, kotak peralatan, ponsel, kacamata, cangkir, kerucut, dan sapu sudah dipisahkan dari model interior agar bisa diangkat. Bidikan memilih permukaan objek, dan petunjuk nama barang muncul di bagian bawah layar. Bagian dekorasi yang menyatu dalam satu mesh mengikuti objek induknya. Perubahan posisi barang berlaku selama sesi berjalan.


Adzan diputar pada jam game 04.00, 12.00, 15.00, 18.00, dan 19.00. Lampu ruang dan teras dikendalikan manual melalui dua saklar di tembok. Saat memulai dinas baru keduanya mati, dan perubahan siang/malam tidak menyalakannya. Posisi saklar disimpan saat melanjutkan dinas.

Saat lentera menyala dan diarahkan ke lokomotif dalam jarak 500 meter, merah memulai pengereman bertahap menuju titik 10 meter sebelum posisi petugas saat sinyal pertama diterima. Merah tetap menahan kereta sampai sinyal hijau diterima, termasuk saat lentera dipadamkan atau warnanya diubah menjadi kuning. Kuning membatasi laju kereta yang tidak sedang ditahan merah. Hijau melepaskan pembatas lentera. Setiap keberangkatan kembali setelah berhenti diawali klakson dan jeda 1,2 detik. Perintah berhenti manual atau darurat tetap berlaku sampai dilepas melalui kontrolnya.
