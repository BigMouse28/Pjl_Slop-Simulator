# Analisis alur PJL Slop Simulator

Analisis ini mengikuti implementasi di folder PJLSlopSimulator-terpisah. Dokumen ini menyediakan bahan flowchart, workflow, activity diagram, class diagram, state diagram, dan sequence diagram.

Seluruh simulasi berjalan di browser. Server menyediakan halaman, JavaScript, dan aset. Pengaturan serta progres disimpan pada localStorage dengan kunci pjl352. Kode menggabungkan kelas, fungsi modul, objek biasa, dan state bersama.

## 1. Peta sistem

| Bagian | Berkas atau folder | Peran |
| --- | --- | --- |
| Halaman | index.html, style.css | Canvas, menu, jam, bidikan, pesan, dan indikator pemuatan |
| Titik masuk | js/main.js | Memuat modul aplikasi |
| Koordinator | js/runtime.js | Membuat objek sistem, menangani input, dan menjalankan setiap frame |
| Pengaturan | js/settings.js | Membaca dan menulis pengaturan serta progres lokal |
| Aset | js/assets.js, js/world/resources.js, js/world/model-catalog.js | URL, pemuatan berkas, model GLB, dan material |
| Dinas | js/simulation/shift.js | Telepon, sirine, palang, keselamatan, pencatatan, skor, dan hasil |
| Kereta | js/simulation/trains.js | Jenis rangkaian, model aktif, gerak, dan kontrol mode coba |
| Siklus harian | js/simulation/day-cycle.js | Waktu dipercepat, jadwal acak, cuaca, dan adzan |
| Semboyan | js/simulation/lantern-signals.js | Respons warna dan klakson sebelum berangkat kembali |
| Dunia | js/world/crossing.js | Bangunan, rel, jalan, palang, dan saklar |
| NPC | js/world/traffic.js | Kendaraan, pejalan kaki, kemacetan, dan reaksi NPC |
| Interaksi | js/world/object-interactions.js | Mengambil barang, duduk, lentera, senter, dan mode tata |
| Penataan | js/world/furniture-placement.js | Raycast, ghost, kisi, rotasi, collision check, dan konfirmasi |
| Aksi pemain | js/world/player-actions.js | Lari, lompat, minum, dan pukulan |
| Cahaya | js/world/pos-lighting.js | Penerangan tambahan yang mengikuti dua saklar |
| Gambar dan suara | js/engine, js/graphics, js/audio | Three.js, efek gambar, langit, dan audio |

## 2. Flowchart utama

~~~mermaid
flowchart TD
    A["Browser membuka index.html"] --> B["Muat CSS dan main.js"]
    B --> C["Evaluasi modul dan baca localStorage"]
    C --> D["Siapkan renderer, scene, kamera, dan pemain"]
    D --> E["Muat tekstur dan model"]
    E --> F{"Aset berhasil dimuat?"}
    F -- Tidak --> G["Tampilkan kegagalan pemuatan"]
    F -- Ya --> H["Bangun dunia, lalu lintas, audio, dan pengendali"]
    H --> I["Daftarkan target interaksi dan ukuran layar"]
    I --> J["Panaskan shader dan tekstur"]
    J --> K["Hapus layar pemuatan dan tampilkan menu"]
    K --> L{"Pilihan pemain"}
    L -- Pengaturan atau panduan --> M["Tampilkan halaman menu"]
    M --> K
    L -- Mulai sesi --> N["Siapkan audio dan data dinas"]
    L -- Lanjutkan simpanan --> O["Pulihkan checkpoint"]
    N --> P["Mulai DayCycle dan aktifkan gameplay"]
    O --> P
    P --> Q["Jalankan game loop"]
~~~

Fungsi asinkron di runtime.js menjalankan bootstrap ini. Fungsi oN() menyiapkan sumber daya. Pembangunan dunia menggunakan generator rF.bangun() yang dikerjakan bertahap melalui wy().

Fungsi aW() menjadi pintu masuk sesi. Urutannya adalah reset aksi sementara, persiapan audio, dU.mulai(), dayCycle.start(), lalu rW() untuk mengaktifkan gameplay.

## 3. State aplikasi

| Variabel | Makna |
| --- | --- |
| hU | Tampilan utama dengan nilai muat, menu, atau main |
| gU | Penanda sesi sedang dijeda |
| dU.jalan | Penanda dinas aktif |
| mU | Penanda pointer lock |
| aU | Objek pemain, berisi posisi, arah, dan state input tertentu |
| eU | Objek pengaturan dan progres |
| yU | Adaptor pesan HUD, hasil, dan penyimpanan |

Pause memakai kombinasi hU = menu dan gU = true. Menu utama memakai hU = menu dan gU = false. Menu hasil serta gagal memakai mekanisme SU() yang juga menampilkan menu.

~~~mermaid
stateDiagram-v2
    [*] --> Memuat
    Memuat --> MenuUtama: aset dan shader siap
    Memuat --> GagalMemuat: kesalahan aset
    MenuUtama --> Bermain: mulai atau lanjutkan
    Bermain --> Jeda: P, Esc, atau kehilangan pointer lock
    Jeda --> Bermain: lanjutkan
    Jeda --> MenuUtama: pilih menu utama
    Bermain --> Hasil: dinas selesai
    Bermain --> GagalDinas: kondisi gagal
    Hasil --> Bermain: ulangi atau dinas berikutnya
    GagalDinas --> Bermain: ulangi atau lanjutkan simpanan
    Hasil --> MenuUtama
    GagalDinas --> MenuUtama
~~~

Label Hasil dan GagalDinas dalam diagram merangkum kondisi UI serta flag dinas. Saat jeda, pembaruan pemain, waktu dinas, dan lalu lintas ditahan. Render dan sebagian animasi lingkungan masih dapat diperbarui.

## 4. Game loop

Fungsi D() dijalankan melalui requestAnimationFrame(). Delta waktu dibatasi hingga 0,05 detik. D() memanggil h() untuk memperbarui logika, g() untuk menggambar, kemudian pembaruan FPS.

Urutan utama dalam h() adalah sebagai berikut.

1. Perbarui gerak tambahan melalui PlayerActions.updateMotion().
2. Terapkan pengaturan skala kecepatan pada kereta aktif.
3. Hitung jam tampilan dari state dinas.
4. Saat bermain, jalankan uU() untuk gerak pemain, tabrakan horizontal, dan kamera.
5. Perbarui perintah tuas palang.
6. Jalankan rB.detak() untuk dinas dan kereta, atau lalu lintas latar sesuai state menu.
7. Jalankan DayCycle.update() selama gameplay.
8. Perbarui langit, cuaca, bangunan, lampu, dan posisi pendengar audio.
9. Perbarui semboyan bawaan, karet, pukulan, dan animasi minum.
10. Perbarui ghost furnitur, target interaksi, HUD, dan jadwal.
11. Gambar scene melalui iH.gambar().

~~~mermaid
flowchart LR
    A["Keyboard dan mouse"] --> B["State input dan perintah"]
    B --> C["Pemain dan dinas"]
    C --> D["Kereta, palang, dan lalu lintas"]
    D --> E["Jam, cuaca, cahaya, dan audio"]
    E --> F["Interaksi dan HUD"]
    F --> G["Render"]
    G --> H["Frame berikutnya"]
    H --> B
~~~

## 5. Workflow penjaga perlintasan

Alur operasional normal adalah menunggu pemberitahuan, menjawab telepon, mengaktifkan sirine, menutup palang, mengawasi kereta, membuka palang setelah aman, dan mencatat perjalanan.

Runtime memilih target tombol panel, telepon, buku, HT, atau saklar berdasarkan jarak serta arah pandang. Input E atau klik diteruskan ke fungsi aksi target. Jangkauan panel dan perlengkapan operasional dibatasi 1,9 meter. Pemilihan barang pada ObjectInteractions memakai batas 3,2 meter.

~~~mermaid
sequenceDiagram
    actor P as Pemain
    participant R as Runtime
    participant D as Dinas rB
    participant K as Kereta tz
    participant W as Dunia rF
    participant S as Audio _I
    participant U as HUD
    R->>D: detak(dt)
    D->>K: buat instance saat mendekati jadwal
    D->>S: pemberitahuan, genta, dan dering
    P->>R: E pada telepon
    R->>D: angkat()
    D->>S: hentikan dering dan putar informasi
    D->>U: tampilkan informasi perjalanan
    P->>R: aktifkan SIRINE dan TUTUP
    R->>D: tekan(sirine), tekan(tutup)
    D->>W: target dan sudut palang
    loop Selama kereta melintas
        R->>D: detak(dt)
        D->>K: updateTrain() dan detak(dt)
        D->>W: indikator dan pemeriksaan keselamatan
    end
    P->>R: tekan BUKA setelah rangkaian aman
    R->>D: tekan(buka)
    D->>W: buka palang
    P->>R: E pada buku
    R->>D: catat()
    D->>W: tulisBuku()
    D->>U: pesan pencatatan
~~~

Pemeriksaan keselamatan berlangsung bersamaan dengan tugas pemain. Sistem memeriksa kendaraan di rel, palang terbuka saat kereta mendekat, posisi petugas, dan kejadian kendaraan mogok.

Pada mode coba, kelas mz menangani pemanggilan ulang, berhenti, dan maju satu gerbong. Jika pilihan palang otomatis aktif, pengendali tersebut juga mengatur sebagian operasi palang.

## 6. Data dan lifecycle kereta

| Bentuk data | Lokasi | Isi |
| --- | --- | --- |
| Konfigurasi jenis | hL | Parameter dan susunan rangkaian |
| Entri perjalanan | dU.R[] | Jadwal, nomor, nama, arah, flag kejadian, dan nilai tugas |
| Instance simulasi | dU.R[].k, kelas tz | Model aktif, posisi, laju, dan pengereman |

Entri jadwal tersedia sebelum model kereta muncul. Ketika waktu menuju kedatangan kurang dari sekitar 92 detik simulasi dan flag radio belum aktif, rB.detak() membuat instance tz. Genta dan telepon memiliki flag serta waktu tunggu masing-masing.

Lifecycle perjalanan dapat digambar sebagai terjadwal → mendekat → melintas → seluruh rangkaian lewat → selesai dan model dibuang.

Properti tz.lewat menjadi benar ketika d < -panjang - 5. Status ini memperhitungkan seluruh rangkaian.

## 7. Workflow lentera

LanternSignals.updateTrain() dipanggil sebelum tz.detak(). Metode ini membaca sinyal dan memperbarui state keberangkatan.

Sinyal dibaca ketika lentera dipegang dan menyala, kereta belum seluruhnya lewat, jarak paling jauh 500 meter, serta dot product arah pandang terhadap arah lokomotif minimal 0,9.

~~~mermaid
flowchart TD
    A["Perbarui kereta"] --> B{"Sinyal lentera terbaca?"}
    B -- Tidak --> H["Gunakan perintah yang tersimpan"]
    B -- Ya --> C{"Warna"}
    C -- Merah --> D["Aktifkan lanternHold dan titik berhenti"]
    D --> E["Hitung perlambatan dari laju dan jarak tersisa"]
    C -- Kuning --> F["Batasi target laju"]
    C -- Hijau --> G["Lepaskan penahan lentera"]
    E --> H
    F --> H
    G --> H
    H --> I{"Berhenti dan semua penahan sudah dilepas?"}
    I -- Ya --> J["Klakson dan tunggu 1,2 detik"]
    I -- Tidak --> K["Perbarui gerak atau tetap berhenti"]
    J --> K
~~~

Titik berhenti disimpan ketika merah pertama diterima, secara longitudinal 10 meter sebelum posisi petugas saat itu. Perlambatan awal mengikuti v² dibagi dua kali jarak tersisa, dengan batas minimum kecil.

lanternHold tetap aktif ketika lampu dipadamkan atau berubah kuning. Hijau melepas penahan lentera. Keberangkatan juga memeriksa tahan, rem, dan sasar untuk perintah berhenti lainnya.

State keberangkatan pada WeakMap meliputi initial, moving, stopped, dan announcing. Peralihan dari stopped ke announcing memicu klakson dan departureWait.

## 8. Workflow penataan barang

ObjectInteractions menyimpan barang aktif pada held. item.home memuat pose awal sesi. item.position, item.quaternion, item.scale, dan item.parent menyimpan keadaan sebelum pengambilan.

~~~mermaid
flowchart TD
    A["Bidik barang dan tekan X"] --> B{"Ada target?"}
    B -- Tidak --> C["Pesan dekati barang"]
    B -- Ya --> D["Simpan pose dan pindahkan barang ke kamera"]
    D --> E{"Aksi"}
    E -- X lagi atau klik kiri --> F["Buat ghost dan sembunyikan barang asli"]
    E -- Shift dan X --> G["Pulihkan pose awal sesi"]
    E -- Q pada lampu --> H["Nyalakan atau padamkan cahaya"]
    F --> I["Raycast permukaan"]
    I --> J["Kisi 5 cm dan rotasi"]
    J --> K{"Permukaan valid dan bebas tabrakan?"}
    K -- Ya --> L["Ghost hijau"]
    K -- Tidak --> M["Ghost merah"]
    L --> N{"Input"}
    M --> N
    N -- Bidikan atau scroll --> I
    N -- Klik kiri --> O{"Validasi ulang berhasil?"}
    O -- Tidak --> I
    O -- Ya --> P["Terapkan pose ghost dan bersihkan preview"]
    N -- Klik kanan --> Q["Pulihkan pose sebelum pengambilan"]
    N -- Q pada lampu --> H
~~~

Raycast penataan menjangkau 6 meter. Ketika pointer terkunci, ray mengikuti bidikan tengah layar. Ketika pointer bebas, ray mengikuti koordinat pointer canvas.

Permukaan mendatar diterima melalui normal y > 0,7. Dinding diterima ketika nilai mutlak normal y < 0,15. Pemeriksaan tabrakan memakai bounding box awal, kemudian irisan bounding box lokal terhadap segitiga geometri penghalang.

Scroll mengubah sudut secara kontinu. Shift+scroll membuat langkah 90 derajat. Konfirmasi memvalidasi lokasi lagi sebelum menerapkan transformasi.

## 9. Waktu, cuaca, saklar, dan aksi pemain

Jam game dihitung dari jamAwal + t × 24 / 1800. Satu detik simulasi setara dengan 48 detik game. Setiap siklus 1.800 detik memiliki 4–8 kedatangan otomatis dengan bobot acak untuk mencampurkan jeda pendek dan panjang.

Mode coba menambahkan jadwal siklus berikutnya. Pemanggilan manual R dapat menambah perjalanan di luar jumlah otomatis. Adzan dipicu ketika jam absolut game melintasi 04.00, 12.00, 15.00, 18.00, atau 19.00.

Siklus jadwal dihitung sejak awal sesi. Pemeriksaan adzan memakai jam absolut game yang dapat melewati 24. Karena itu, awal siklus jadwal mengikuti jam mulai sesi.

Cuaca dipilih secara berkala. Label panas memakai target visual cerah. Mendung dan hujan memiliki perubahan target awan serta intensitas hujan.

Saklar _N mempunyai nyala[0] untuk ruang dan nyala[1] untuk teras. Saat dinas baru dimulai, keduanya mati. Input E mengubah state saklar. PosLighting membaca state ini untuk menentukan intensitas lampu tambahan.

PlayerActions menangani deteksi W dua kali, jumpOffset, charge pukulan, dan animasi minum. Target pukulan dipilih melalui CH.siapa(), dibatasi jangkauan, lalu diberi reaksi melalui CH.kena(). Minum memerlukan gelas atau cangkir pada held.

## 10. Pemetaan kelas untuk laporan

| Nama yang mudah dibaca | Nama kelas aktual | Metode utama |
| --- | --- | --- |
| PengendaliDinas | rB | mulai, detak, tekan, angkat, catat, simpan, gagal, selesai |
| DuniaPerlintasan | rF | bangun, tulisJadwal, detak |
| Kereta | tz | detak, taruh, buang |
| PengendaliModeCoba | mz | panggil, henti, maju, lagi, detak |
| LaluLintas | CH | detak, siapa, kena |
| AudioGame | _I | mulai, sirine, dering, klakson, adzan, detak |
| SaklarPos | _N | mulai, tekan, detak |
| SiklusHarian | DayCycle | start, scheduleDay, update, serialize |
| SemboyanLentera | LanternSignals | updateTrain, readSignal, updateDeparture |
| InteraksiBarang | ObjectInteractions | pickup, beginPlacement, confirmPlacement, drop, sit, toggleLamp |
| PenataanFurnitur | FurniturePlacement | start, update, rotate, collides, confirm, finish |
| AksiPemain | PlayerActions | keyDown, keyUp, pressPunch, hit, startDrink, updateMotion, updateTools |
| PeneranganPos | PosLighting | update |

Nama pada kolom pertama dapat dipakai sebagai label laporan dengan pemetaan ke kelas aktual. runtime.js membuat objek utama dan menyuntikkan referensi melalui konstruktor.

~~~mermaid
classDiagram
    class rB {
        S
        R
        jalan
        t
        skor
        buku
        mulai(id, saved)
        detak(dt)
        tekan(aksi)
        angkat()
        catat()
        simpan()
        selesai()
    }
    class tz {
        J
        d
        v
        arah
        lanternHold
        departureWait
        detak(dt)
        taruh()
        buang()
    }
    class rF {
        palang
        tabrak
        saklar
        bangun()
        detak(dt)
    }
    class CH {
        k
        orang
        tetap
        siapa(origin, direction)
        kena(npc)
        detak(dt, state)
    }
    class _I {
        mulai()
        sirine(aktif)
        klakson(kereta, durasi)
        adzan()
    }
    class _N {
        nyala
        mulai(saved)
        tekan(index)
        detak(dt, night, exposure)
    }
    class mz {
        g
        panggil(delay)
        henti()
        maju()
        lagi()
    }
    class DayCycle {
        game
        day
        dayEnd
        weather
        start(saved)
        scheduleDay(day)
        update()
        serialize()
    }
    class LanternSignals {
        interactions
        departures
        updateTrain(train)
        readSignal(train)
        updateDeparture(train)
    }
    class ObjectInteractions {
        held
        seat
        lampOn
        pickup()
        beginPlacement()
        confirmPlacement()
        cancelPlacement()
        toggleLamp()
        sit()
    }
    class FurniturePlacement {
        ghost
        valid
        angle
        start(item)
        update()
        rotate(delta, shift)
        collides()
        confirm()
        finish()
    }
    class PlayerActions {
        sprinting
        jumpOffset
        punchMode
        drink
        keyDown(event, time)
        startDrink()
        pressPunch(down)
        hit()
        updateMotion(dt, active)
        updateTools(dt, active)
    }
    class PosLighting {
        switches
        lights
        update(night)
    }
    rB *-- "0..*" tz : instance melalui R.k
    rB --> rF : dunia
    rB --> CH : lalin
    rB --> _I : suara
    rB --> LanternSignals : lanternController
    rB --> DayCycle : dayCycle
    DayCycle --> rB : game
    rB *-- "0..1" mz : coba
    mz --> rB : g
    rF *-- _N : saklar
    PosLighting --> _N : switches
    ObjectInteractions *-- FurniturePlacement : placement
    ObjectInteractions --> rF : world
    LanternSignals --> ObjectInteractions : interactions
    LanternSignals --> tz : perintah gerak
    LanternSignals --> _I : sound
    PlayerActions --> ObjectInteractions : interactions
    PlayerActions --> CH : traffic
    PlayerActions --> _I : sound
~~~

Data pemain aU, pengaturan eU, dan adaptor HUD yU dapat digambar pada object diagram. Nama Pemain, Pengaturan, dan HUD dapat digunakan pada rancangan OOP lanjutan dengan keterangan bahwa implementasi saat ini memakai objek atau fungsi modul.

## 11. Penyimpanan dan penilaian

Alur simpan progres adalah rB.simpan() → yU.simpan() → eU.simpanan[id] → tU() → localStorage.

Autosave dipanggil pada jalur dinas panjang ketika sesi berjalan. Penulisan dilakukan ketika keadaan tenang terpenuhi dan jumlah perjalanan lewat atau catatan buku berubah.

Keadaan tenang memerlukan telepon tidak sedang berdering, perintah palang buka, sudut palang sudah terbuka, kejadian mogok tidak aktif, serta perjalanan yang telah lewat mendapat status buka.

| Data | Perlakuan |
| --- | --- |
| Mutu, volume, sensitivitas, dan skala kecepatan | Masuk objek pengaturan eU |
| Waktu, flag perjalanan, skor, buku, dan saklar | Masuk snapshot progres ketika syarat autosave terpenuhi |
| Jadwal, cuaca, dan indeks hari | Disertakan lewat DayCycle.serialize() |
| Model aktif | Dibuat kembali dari data perjalanan ketika diperlukan |
| Pose penataan furnitur | Bertahan dalam scene selama sesi |
| Lari, lompat, pukulan, dan animasi minum | State sementara yang direset saat memulai atau meninggalkan sesi |

Bobot penilaian akhir adalah telepon 1,5, tutup palang 4, buka palang 2, sikap mengawasi 1,5, dan pencatatan 1. Poin dinormalisasi, disesuaikan penalti/bonus, lalu dibatasi pada rentang 0–100. Nilai lulus minimal 60.

UI hasil menyimpan nilai tertinggi, membuka dinas singkat berikutnya ketika lulus, dan membersihkan checkpoint dinas yang selesai. Penyelesaian dinas juga memeriksa akhir siklus, seluruh perjalanan yang telah lewat, serta keadaan operasional seperti palang dan telepon. Mode coba melanjutkan penjadwalan ke siklus berikutnya.

## 12. Detail yang perlu dicatat ketika menggambar

- DayCycle.start() mengganti game.jamDari dan game.akhirBagian pada instance. Flowchart terbaru perlu mengikuti metode pengganti ini.
- Status dinas aktif, tampilan gameplay, dan pause mempunyai variabel masing-masing.
- Gerak horizontal pemain memakai daftar kotak tabrakan dunia.tabrak. Lompat menambahkan jumpOffset pada posisi kamera.
- Penataan menggunakan raycast dan uji geometri tersendiri. Gerak pemain masih memakai daftar tabrakan horizontal dunia.
- rB.lompat() mengatur transisi antarbagian waktu dinas. Aksi Spasi berasal dari PlayerActions dan memakai alur berbeda.
- Sebagian modul saling mengimpor, termasuk resources dan props. Diagram dependensi modul dapat memiliki siklus.
- Durasi 30 menit menghitung waktu simulasi aktif. Pembatas delta 50 ms dapat membuat simulasi tertinggal dari waktu nyata pada frame yang sangat lambat.
- Pembacaan localStorage menggunakan JSON.parse() langsung. Data JSON lokal yang rusak dapat menghentikan inisialisasi.
- window.UJI menyediakan referensi dan fungsi pengujian, termasuk memulai sesi, menggambar frame, dan memajukan simulasi.

## 13. Paket diagram yang dapat dibuat

| Diagram | Pertanyaan yang dijawab | Rujukan |
| --- | --- | --- |
| Flowchart utama | Bagaimana aplikasi dimulai sampai gameplay? | Bagian 2 |
| State diagram | Bagaimana menu, bermain, jeda, hasil, dan gagal berpindah? | Bagian 3 |
| Activity diagram operasional | Apa yang dilakukan petugas ketika kereta datang? | Bagian 5–6 |
| Sequence diagram | Bagaimana pemain dan sistem berkomunikasi? | Bagian 5 |
| Flowchart lentera | Kapan warna dan klakson memengaruhi perjalanan? | Bagian 7 |
| Activity diagram penataan | Bagaimana barang dipilih, divalidasi, dan diletakkan? | Bagian 8 |
| Class diagram | Kelas apa yang ada dan bagaimana hubungannya? | Bagian 10 |
| Data flow diagram | Bagaimana input, simulasi, UI, aset, dan progres bertukar data? | Bagian 1, 4, dan 11 |

Untuk DFD level awal, aktor eksternalnya adalah Pemain. Penyimpanan lokal browser dapat digambar sebagai data store Progres dan Pengaturan. Proses dapat dibagi menjadi Kelola Sesi, Simulasi Perlintasan, Interaksi Pemain, Render dan Audio, serta Simpan Progres.

Rujukan utama berada pada [runtime.js](PJLSlopSimulator-terpisah/js/runtime.js), [shift.js](PJLSlopSimulator-terpisah/js/simulation/shift.js), [day-cycle.js](PJLSlopSimulator-terpisah/js/simulation/day-cycle.js), dan [object-interactions.js](PJLSlopSimulator-terpisah/js/world/object-interactions.js).

Analisis dilakukan melalui penelusuran kode sumber. Contoh diagram menyederhanakan rincian render Three.js agar hubungan gameplay dapat dibaca pada laporan.
