# FlipPlay

FlipPlay adalah aplikasi dengan backend API Laravel dan frontend statis HTML/CSS/JavaScript.

Dokumentasi method, endpoint, autentikasi, role, parameter, dan contoh request tersedia di [API.md](API.md).

## Persyaratan

- PHP 8.3 atau lebih baru
- Composer
- MySQL atau MariaDB
- Visual Studio Code dengan ekstensi Live Server (untuk menjalankan frontend)

## Menjalankan backend

Perintah berikut dijalankan dari folder backend `flipplay/`:

1. Pasang dependency PHP:

   ```powershell
   composer install
   ```

2. Buat file konfigurasi lokal `.env` dari contoh:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Buat database MySQL bernama `flipplay` (misalnya melalui phpMyAdmin). Sesuaikan `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` di `.env` dengan konfigurasi MySQL lokal.

4. Buat application key dan JWT secret:

   ```powershell
   php artisan key:generate
   php artisan jwt:secret
   ```

5. Jalankan migrasi dan buat akun demo:

   ```powershell
   php artisan migrate
   php artisan db:seed --class=DemoUserSeeder
   ```

   Seeder khusus ini membuat akun user dan creator tanpa perlu mengambil data dari layanan eksternal.

6. Jalankan server backend:

   ```powershell
   php artisan serve --host=127.0.0.1 --port=8000
   ```

   API tersedia di `http://127.0.0.1:8000/api`. Biarkan terminal server tetap berjalan.

## Menjalankan frontend

1. Buka folder `frontend/` di VS Code.
2. Klik kanan `frontend/login.html`, lalu pilih **Open with Live Server**. Alternatifnya, jalankan `frontend/index.html` untuk membuka halaman utama.
3. Pastikan alamat Live Server menggunakan port `5500` (contoh: `http://127.0.0.1:5500`). Frontend mengirim permintaan API ke `http://127.0.0.1:8000/api`, sesuai konfigurasi di `frontend/js/config.js`.
4. Untuk menggunakan Creator Studio, login menggunakan akun creator di bawah.

Pastikan backend dan frontend sama-sama berjalan. Jika backend memakai alamat atau port lain, sesuaikan `API_BASE_URL` pada `frontend/js/config.js`.

## Akun demo

Kedua akun memakai password **`password`**:

| Role | Email |
| --- | --- |
| User | `user@flipplay.test` |
| Creator | `creator@flipplay.test` |

Buat ulang atau perbarui akun tersebut kapan saja dengan menjalankan `php artisan db:seed --class=DemoUserSeeder` dari folder backend.

> Akun demo hanya untuk pengembangan lokal. Jangan gunakan password ini di lingkungan produksi.
