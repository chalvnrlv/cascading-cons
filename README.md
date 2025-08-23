# Cascading consol Application

Aplikasi web untuk mengelola data pegawai dan nasabah dengan tracking berkas.

## Prasyarat

Sebelum menjalankan aplikasi, pastikan telah terinstall:

- Node.js (versi 16 atau lebih baru)
- MySQL Server
- Git

## Langkah Instalasi

1. Clone repositori ini:
   ```bash
   git clone https://github.com/chalvnrlv/cascading-cons.git
   cd cascading-consol
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup database:
   - Buat database baru di MySQL dengan nama `cascading_db`
   - Import file SQL yang tersedia:
     ```bash
     mysql -u root -p cascading_db < Cascading_Physical_Export_create.sql
     ```

4. Konfigurasi environment:
   - Buat file `.env` di root folder dengan isi:
     ```env
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_password
     DB_NAME=cascading_db
     PORT=3001
     ```

## Menjalankan Aplikasi

1. Jalankan aplikasi:
   ```bash
   npm start
   ```
   dan
   ```bash
   npx tsx watch service/server.ts
   ```

2. Buka browser dan akses:
   - Frontend: `http://localhost:5173`
   - Backend: `http://localhost:3001`

## Fitur Aplikasi

- Login sebagai Admin atau Pegawai
- Dashboard Admin:
  - Manajemen data pegawai
  - Monitoring data nasabah dan tracking
- Dashboard Pegawai:
  - Input data nasabah
  - Update tracking berkas
  - Monitoring progress nasabah

## Teknologi yang Digunakan

- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express
- Database: MySQL
- Styling: Tailwind CSS
