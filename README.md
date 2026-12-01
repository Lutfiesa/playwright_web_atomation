# Playwright Web Automation — SauceDemo

Proyek otomatisasi pengujian web (*End-to-End Test Automation*) untuk aplikasi demo e-commerce **[SauceDemo](https://www.saucedemo.com/)** menggunakan **Playwright** dan JavaScript dengan pendekatan **Page Object Model (POM)** serta **Data-Driven Testing (DDT)**.

---

## Deskripsi Project

Project ini menguji alur fungsional utama pada website SauceDemo secara otomatis di browser Chromium, meliputi:
- **Autentikasi (Login):** Pengujian login valid dan skenario login gagal (username salah, username kosong, password kosong, dan keduanya kosong) berbasis data eksternal JSON.
- **Katalog Produk (Inventory):** Pengujian filter pengurutan nama produk secara alfabetis (**A to Z**) dan verifikasi kesesuaian urutannya.
- **Keranjang Belanja (Add/Remove Cart):** Penambahan 1 produk, penambahan beberapa produk sekaligus, serta penghapusan produk dari keranjang beserta validasi badge keranjang.
- **Checkout:** Alur checkout lengkap hingga konfirmasi pesanan berhasil (*Success checkout*) dan validasi error saat data informasi pembeli kosong.
- **Pelaporan & CI/CD:** Menghasilkan laporan **HTML** dan **JSON** dengan penamaan timestamp dinamis di lokal, serta terintegrasi dengan **GitHub Actions**, publikasi laporan ke **GitHub Pages**, dan notifikasi hasil pengujian ke **Slack**.

### Teknologi yang Digunakan
- **[Playwright](https://playwright.dev/)** (`@playwright/test` `^1.64.1`) — Framework automation testing
- **JavaScript** (dengan pemeriksaan tipe `// @ts-check` via `jsconfig.json`)
- **[dotenv](https://github.com/motdotla/dotenv)** (`^18.0.10`) — Manajemen environment variable (`.env`)
- **GitHub Actions & GitHub Pages** — Eksekusi test otomatis (CI/CD) dan hosting laporan HTML
- **Slack Incoming Webhook** — Notifikasi ringkasan hasil pengujian beserta tombol akses ke report

---

## Struktur Folder

```text
playwright-test/
├── .github/
│   ├── scripts/
│   │   └── send-slack.js         # Script pengiriman ringkasan hasil test ke Slack
│   └── workflows/
│       └── playwright.yml        # Pipeline CI/CD GitHub Actions (test & deploy GitHub Pages)
├── pages/                        # Page Object Model (POM)
│   ├── login.page.js             # Locator & aksi halaman Login
│   ├── inventory.page.js         # Locator & aksi halaman Inventory / Produk
│   └── checkout.page.js          # Locator & aksi halaman Cart & Checkout
├── test-data/                    # Data pengujian eksternal (JSON)
│   ├── userLogin.json            # Kredensial valid & daftar skenario login invalid
│   └── userCheckout.json         # Data informasi pembeli untuk checkout
├── tests/                        # Test suite (spesifikasi pengujian)
│   ├── login.spec.js             # Test case Login
│   ├── inventory.spec.js         # Test case Sorting produk A-Z
│   ├── addcart.spec.js           # Test case Tambah & hapus produk dari keranjang
│   └── checkout.spec.js          # Test case Checkout sukses & gagal
├── .env                          # Konfigurasi environment lokal (tidak di-push ke Git)
├── .gitignore
├── jsconfig.json                 # Konfigurasi IntelliSense & type checking JS
├── package.json
└── playwright.config.js          # Konfigurasi Playwright, browser, timeout, & reporter
```

---

## Prasyarat

- **Node.js** (disarankan versi LTS)
- **npm** (terpasang otomatis bersama Node.js)

---

## Cara Instalasi & Menjalankan Project

### 1. Clone Repository & Masuk ke Folder Project
```bash
git clone https://github.com/Lutfiesa/playwright_web_atomation.git
cd playwright_web_atomation
```

### 2. Install Dependencies & Browser Playwright
```bash
npm install
npx playwright install
```

### 3. Konfigurasi File `.env`
Buat file `.env` di root folder project dan isi konfigurasi berikut:
```env
BASE_URL=https://www.saucedemo.com/
TIMEOUT=30000
```

### 4. Menjalankan Pengujian

| Tujuan | Perintah |
| :--- | :--- |
| Menjalankan seluruh test (headless) | `npx playwright test` |
| Menjalankan seluruh test dengan tampilan browser | `npx playwright test --headed` |
| Menjalankan dalam mode UI interaktif | `npx playwright test --ui` |
| Menjalankan file test tertentu | `npx playwright test tests/login.spec.js` |
| Melihat daftar seluruh skenario test | `npx playwright test --list` |

### 5. Membuka Laporan Hasil Pengujian (Report)
Saat dijalankan di komputer lokal, report otomatis tersimpan sesuai tanggal dan jam eksekusi di dalam folder `test-report/`:
- **HTML Report:** `test-report/html/report-YYYY-MM-DD_HH-mm-ss/`
- **JSON Report:** `test-report/json/report-YYYY-MM-DD_HH-mm-ss.json`

Untuk membuka HTML report lewat terminal, arahkan ke folder report hasil eksekusi:
```bash
npx playwright show-report test-report/html/report-YYYY-MM-DD_HH-mm-ss
```

---

## Hasil Pengujian

Hasil eksekusi seluruh test suite menggunakan perintah `npx playwright test` pada browser **Chromium** (`6 workers`):

```text
Running 8 tests using 6 workers

[1/8] [chromium] › tests\addcart.spec.js:22:5 › Add 3 product to cart
[2/8] [chromium] › tests\checkout.spec.js:15:5 › Success checkout product
[3/8] [chromium] › tests\addcart.spec.js:10:5 › Add 1 product to cart
[4/8] [chromium] › tests\addcart.spec.js:34:5 › Remove product from cart
[5/8] [chromium] › tests\inventory.spec.js:10:5 › Sort products by name A to Z
[6/8] [chromium] › tests\checkout.spec.js:37:5 › Failed checkout with empty information
[7/8] [chromium] › tests\login.spec.js:30:5 › Valid Login
[8/8] [chromium] › tests\login.spec.js:41:5 › Failed Login
  8 passed (3.9s)
```

### Ringkasan Skenario yang Teruji (`8/8 Passed`)

| File Test | Nama Test Case | Deskripsi Skenario | Status |
| :--- | :--- | :--- | :---: |
| `tests/login.spec.js` | `Valid Login` | Login dengan akun valid lalu validasi halaman Inventory | Passed |
| `tests/login.spec.js` | `Failed Login` | Login dengan 4 variasi data invalid dari `userLogin.json` dan validasi pesan error | Passed |
| `tests/inventory.spec.js` | `Sort products by name A to Z` | Memilih filter `az` dan memastikan nama produk terurut A–Z | Passed |
| `tests/addcart.spec.js` | `Add 1 product to cart` | Menambahkan Sauce Labs Backpack dan verifikasi badge keranjang bernilai `1` | Passed |
| `tests/addcart.spec.js` | `Add 3 product to cart` | Menambahkan 3 produk dan verifikasi badge keranjang bernilai `3` | Passed |
| `tests/addcart.spec.js` | `Remove product from cart` | Menambahkan 3 produk lalu menghapus semuanya dan memastikan badge tersembunyi | Passed |
| `tests/checkout.spec.js` | `Success checkout product` | Checkout produk menggunakan data `userCheckout.json` hingga muncul `Thank you for your order!` | Passed |
| `tests/checkout.spec.js` | `Failed checkout with empty information` | Submit form checkout kosong dan validasi pesan error `Error: First Name is required` | Passed |

---

## Integrasi CI/CD (GitHub Actions, Pages & Slack)

Workflow pada [.github/workflows/playwright.yml](.github/workflows/playwright.yml) otomatis berjalan pada setiap event `push` dan `pull_request` ke branch `main`/`master`, atau secara manual melalui `workflow_dispatch`:
1. **Job `test`:** Menjalankan seluruh test Playwright, mengunggah artifact report untuk GitHub Pages, dan mengirim ringkasan status ke Slack melalui `.github/scripts/send-slack.js`.
2. **Job `deploy`:** Menerbitkan laporan HTML ke **GitHub Pages** agar bisa diakses secara online.
3. **Secret yang diperlukan di GitHub Repository:** Tambahkan `SLACK_WEBHOOK_URL` pada menu **Settings > Secrets and variables > Actions** agar notifikasi Slack aktif.
