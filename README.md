# Pjl_Slop-Simulator
game hasil karya orang lain, kemudian saya kembangkan sendiri atau menambah, mengurangi, mengubah dan lain lain 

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

- Arahkan bidikan ke barang, tekan X untuk mengangkatnya dan X lagi untuk meletakkannya di depan pemain.
- Arahkan bidikan ke kursi, tekan C untuk duduk dan C lagi untuk berdiri.
- Angkat lentera dengan X, lalu tekan Q untuk menyalakan atau mematikan sorot. Tekan 1, 2, atau 3 untuk memilih merah, kuning, atau hijau. X meletakkan lentera.
- Tekan minus atau sama dengan untuk menurunkan atau menaikkan kecepatan kereta sebesar 10%. Slider tersedia di Pengaturan.
- Jadwal kedatangan diacak setiap dinas. Mode coba terus memanggil kereta dengan jeda acak, dan tombol R tetap bisa memanggilnya secara manual. Waktu bergerak 2 menit game per detik bermain, sehingga siklus 24 jam memakan sekitar 12 menit bermain aktif. Cuaca berganti acak sepanjang sesi.

Kursi petugas, bangku hijau, radio, topi, sepatu, gelas, kotak peralatan, ponsel, kacamata, cangkir, kerucut, dan sapu sudah dipisahkan dari model interior agar bisa diangkat. Bidikan memilih permukaan objek, dan petunjuk nama barang muncul di bagian bawah layar. Bagian dekorasi yang menyatu dalam satu mesh mengikuti objek induknya. Perubahan posisi barang berlaku selama sesi berjalan.
