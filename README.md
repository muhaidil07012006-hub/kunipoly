# KuniPoly — Monopoli Dunia 3D Multiplayer

Game **Monopoli Dunia 3D** untuk **2–3 pemain** yang 100% statis sehingga bisa langsung di-host di **GitHub Pages** tanpa server backend sendiri.

## Fitur Utama
- **Papan Monopoli Dunia 28 Petak (3D):** 18 negara dalam 6 grup benua, 2 Bandara Internasional, Pajak, Parkir Bebas (tabungan pajak), Penjara, dan 16 Kartu Perintah (*Kesempatan* & *Takdir*).
- **6 Bidak Hewan 3D:** Kucing (*Neko*), Anjing (*Shiba*), Ayam (*Tori*), Kelinci (*Usagi*), Panda, dan Katak (*Kaeru*) dengan animasi napas idle, lompatan petak demi petak, dan *squash & stretch*.
- **Nuansa Layar Jepang Modern:** Latar 3D malam indigo dengan Gunung Fuji, gerbang Torii, lentera Chochin hangat, kelopak sakura melayang, dan HUD *Washi & Lacquer*.
- **3 Mode Main:**
  - **Online Room (2–3 Pemain via PeerJS/WebRTC):** Buat room, salin link undangan (`?room=KODE`), lalu main bersama teman langsung dari browser.
  - **Lawan Bot AI:** Main solo melawan 1–2 Bot AI.
  - **Pass & Play:** Main bergantian 2–3 orang di satu perangkat.

## Cara Menjalankan di Lokal
Karena memakai ES Modules, jalankan lewat server lokal statis (misalnya Python atau VS Code Live Server):

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000` di browser.

## Cara Upload & Main via Link GitHub Pages
1. Buat repository baru di GitHub (misal `kunipoly`).
2. Upload seluruh file proyek ini (`index.html`, `styles.css`, folder `src/`, dan `README.md`) ke branch `main`.
3. Buka **Settings → Pages** di repository GitHub kamu.
4. Pada bagian **Build and deployment → Source**, pilih **Deploy from a branch**, pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
5. Tunggu 1–2 menit hingga link `https://<username>.github.io/kunipoly/` aktif dan siap dibagikan ke teman!
