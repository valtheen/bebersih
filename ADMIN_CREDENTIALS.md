# Admin Credentials

Berikut adalah daftar credentials admin yang bisa digunakan untuk login ke panel admin:

## Admin Accounts

| Email | Password | Nama |
|-------|----------|------|
| admin@bebersih.com | admin123 | Admin BEBERSIH |
| admin1@bebersih.com | admin123 | Admin 1 |
| admin2@bebersih.com | admin123 | Admin 2 |
| superadmin@bebersih.com | superadmin123 | Super Admin |

## User Accounts (for testing)

| Email | Password | Nama |
|-------|----------|------|
| user@email.com | user123 | John Doe |
| user1@email.com | user123 | Jane Doe |

## Cleaner Accounts (for testing)

| Email | Password | Nama |
|-------|----------|------|
| cleaner@email.com | cleaner123 | Maria Santos |
| cleaner1@email.com | cleaner123 | Robert Kim |

## Cara Login

1. Buka halaman login: http://localhost:5173/login
2. Pilih tab "Admin"
3. Masukkan email dan password dari tabel di atas
4. Klik "Masuk sebagai Admin"
5. Anda akan di-redirect ke `/admin`

## Catatan

- Untuk production, credentials ini harus diganti dengan sistem autentikasi yang lebih aman
- Password harus di-hash dan disimpan di database
- Implementasikan rate limiting untuk mencegah brute force attacks
- Gunakan JWT atau session tokens untuk autentikasi
