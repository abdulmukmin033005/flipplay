# FlipPlay API

Dokumentasi endpoint untuk backend Laravel FlipPlay.

## Base URL dan format request

URL lokal default:

```text
http://127.0.0.1:8000/api
```

Semua endpoint menerima dan mengembalikan JSON, kecuali upload media yang menggunakan `multipart/form-data`. Sertakan header berikut untuk request JSON:

```http
Accept: application/json
Content-Type: application/json
```

Untuk endpoint yang memerlukan login, kirim JWT pada header:

```http
Authorization: Bearer <access_token>
```

Token didapat dari endpoint login atau register. Role akun baru hasil register selalu `user`.

## Ringkasan endpoint

| Method | Endpoint | Auth | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| POST | `/register` | Tidak | — | Membuat akun user dan mengembalikan token JWT. |
| POST | `/login` | Tidak | — | Login dengan email dan password. |
| GET | `/me` | JWT | Semua role terautentikasi | Mengambil akun yang sedang login. |
| POST | `/logout` | JWT | Semua role terautentikasi | Membatalkan sesi/token JWT. |
| GET | `/media` | Tidak | — | Daftar media; mendukung pencarian, filter, pengurutan, dan pagination. |
| GET | `/media/{media}` | Tidak | — | Detail satu media. |
| POST | `/media` | JWT | `admin`, `creator` | Membuat media baru. |
| PUT, PATCH | `/media/{media}` | JWT | `admin`, `creator` | Memperbarui media. Creator hanya dapat mengubah media miliknya. |
| DELETE | `/media/{media}` | JWT | `admin`, `creator` | Menghapus media. Creator hanya dapat menghapus media miliknya. |
| GET | `/users` | Tidak | — | Daftar user dengan jumlah media di koleksi. |
| GET | `/users/{user}` | Tidak | — | Detail user dan koleksi medianya. |
| GET | `/users/{user}/collection` | Tidak | — | Daftar media pada koleksi user. |
| POST | `/users/{user}/collection` | JWT | `user`, `admin`, `creator` | Menambahkan media ke koleksi; hanya pemilik koleksi atau admin. |
| DELETE | `/users/{user}/collection/{media}` | JWT | `user`, `admin`, `creator` | Menghapus media dari koleksi; hanya pemilik koleksi atau admin. |
| GET | `/creator/studio` | JWT | `creator`, `admin` | Mengambil daftar media Creator Studio. Creator hanya melihat medianya sendiri; admin dapat melihat semua media. |

`{user}` dan `{media}` adalah ID record di database. Prefix `/api` sudah termasuk pada Base URL, jadi jangan menambahkannya lagi pada path di tabel.

## Detail request

### Registrasi — `POST /register`

```json
{
  "name": "Nama User",
  "email": "user@example.test",
  "password": "password123",
  "password_confirmation": "password123"
}
```

Password minimal 8 karakter. Email harus valid dan belum digunakan. Berhasil membuat akun mengembalikan HTTP `201`, data user, dan `access_token`.

### Login — `POST /login`

```json
{
  "email": "creator@flipplay.test",
  "password": "password"
}
```

Berhasil mengembalikan `access_token`, `token_type`, `expires_in`, dan data user. Kredensial salah mengembalikan HTTP `401`.

### Media — `GET /media`

Query parameter opsional:

| Parameter | Contoh | Keterangan |
| --- | --- | --- |
| `search` | `?search=naruto` | Mencari kata pada judul media. |
| `type` | `?type=anime` | Filter tipe (`anime`, `film`, atau `series`). |
| `sort` | `?sort=latest` | `latest` mengurutkan ID terbaru lebih dulu; nilai lain/default mengurutkan ID terlama lebih dulu. |
| `page` | `?page=2` | Memilih halaman hasil; 10 item per halaman. |

Contoh gabungan: `GET /media?search=naruto&type=anime&sort=latest&page=1`.

### Buat media — `POST /media`

Gunakan `multipart/form-data` dengan field berikut:

| Field | Wajib | Keterangan |
| --- | --- | --- |
| `title` | Ya | String, maksimal 255 karakter, harus unik. |
| `genre` | Ya | String, maksimal 255 karakter. |
| `type` | Ya | `anime`, `film`, atau `series`. |
| `year` | Ya | Integer mulai 1900 sampai tahun depan. |
| `episodes` | Tidak | Integer minimal 1 atau kosong. |
| `file` | Ya | JPG, JPEG, PNG, WEBP, MP4, MOV, atau PDF; maksimal 20 MB. |

`creator_id` diisi otomatis dari akun yang login. Respons berhasil menggunakan HTTP `201`.

### Perbarui media — `PUT /media/{media}` dan `PATCH /media/{media}`

Field media sama seperti saat membuat media dan dikirim sebagai `multipart/form-data`. Untuk `PUT`, field wajib tetap harus dikirim. Untuk `PATCH`, field boleh dikirim sebagian; file juga boleh tidak dikirim. Creator hanya dapat memperbarui media dengan `creator_id` miliknya.

### Koleksi user

Tambah media dengan `POST /users/{user}/collection`:

```json
{
  "media_id": 1
}
```

User hanya dapat mengubah koleksinya sendiri; admin dapat mengubah koleksi user mana pun. Menambahkan media yang sudah ada mengembalikan HTTP `409`. Menghapus item dilakukan dengan `DELETE /users/{user}/collection/{media}`.

## Respons error umum

| HTTP | Makna |
| --- | --- |
| `401` | Token tidak ada/tidak valid, atau kredensial login salah. |
| `403` | Role tidak diizinkan atau user mencoba mengakses data milik user lain. |
| `404` | ID user/media tidak ditemukan atau media tidak ada di koleksi tersebut. |
| `409` | Media sudah ada di koleksi. |
| `422` | Validasi input gagal; respons berisi pesan dan rincian field yang salah. |

## Akun demo lokal

| Role | Email | Password |
| --- | --- | --- |
| User | `user@flipplay.test` | `password` |
| Creator | `creator@flipplay.test` | `password` |

Akun demo dibuat dari folder backend menggunakan:

```powershell
php artisan db:seed --class=DemoUserSeeder
```
