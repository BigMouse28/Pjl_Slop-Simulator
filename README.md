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
