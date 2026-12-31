# Panduan Website waterfallbali.com

Website ini dibuat pakai **Jekyll** dan di-hosting gratis di **GitHub Pages**.
Tiap kali ada file yang diubah di repo, GitHub otomatis membangun ulang website-nya (sekitar 1 menit).

- Repo: https://github.com/algosbiz/waterfallbali
- Website (sementara): https://algosbiz.github.io/waterfallbali/
- Folder di laptop: `C:\Aziz SEO Work\Aziz\AdSense Project\Waterfall\waterfallbali-site`

## Istilah GitHub yang perlu tahu

| Istilah | Artinya |
|---|---|
| Repo (repository) | Folder project di GitHub, isinya semua file website |
| Commit | "Save" perubahan, lengkap dengan catatan apa yang diubah |
| Push | Upload commit dari laptop ke GitHub |
| Pull | Download perubahan terbaru dari GitHub ke laptop |
| Branch `main` | Versi utama website. Yang ada di `main` itulah yang tampil online |

## Isi folder

| File / folder | Isinya |
|---|---|
| `articles/` | Semua artikel, dikelompokkan per bagian (waterfalls, tips-and-guide, dst.) |
| `index.html` | Halaman depan |
| `about.md`, `contact.md`, `privacy-policy.md`, `disclaimer.md` | Halaman wajib untuk AdSense |
| `_config.yml` | Pengaturan website (nama situs, ID AdSense) |
| `_data/sections.yml` | Nama dan deskripsi 5 bagian di menu |
| `_layouts/`, `_includes/`, `assets/css/` | Tampilan (template dan CSS). Biasanya tidak perlu diubah |

## Cara menulis artikel (paling gampang, lewat web GitHub)

1. Buka https://github.com/algosbiz/waterfallbali dan masuk ke folder `articles/`, lalu pilih file artikelnya.
2. Klik ikon pensil (**Edit this file**) di kanan atas.
3. Bagian paling atas di antara dua garis `---` adalah **front matter** (pengaturan halaman):
   - `title` = H1 artikel
   - `seo_title` = meta title
   - `description` = meta description
   - `permalink` = URL halaman. **Jangan diubah** setelah artikel tayang
   - `draft: true` = artikel belum selesai (tampil label "Coming soon" dan tidak diindeks Google)
4. Tulis artikel di bawah garis `---` kedua, pakai format Markdown:
   - `## Judul` untuk H2, `### Judul` untuk H3
   - `- item` untuk bullet
   - `**tebal**` untuk huruf tebal
   - Link ke artikel lain: `[teks anchor]({{ '/url-artikel' | relative_url }})`
   - Gambar: upload ke folder `assets/images/`, lalu tulis `![deskripsi gambar]({{ '/assets/images/nama-file.jpg' | relative_url }})`
5. Kalau artikel sudah selesai, ubah `draft: true` jadi `draft: false` dan hapus baris `sitemap: false`.
6. Klik **Commit changes...**, isi catatan singkat (misalnya "Tulis artikel Sekumpul Waterfall"), lalu klik **Commit changes**.
7. Tunggu sekitar 1 menit, lalu buka halamannya di website.

Kalau gagal tampil, cek tab **Actions** di repo. Tanda silang merah artinya ada error (biasanya tanda kutip di front matter tidak ditutup).

## Cara kerja dari laptop (pakai git)

Jalankan perintah ini di PowerShell, dari folder website:

```powershell
cd "C:\Aziz SEO Work\Aziz\AdSense Project\Waterfall\waterfallbali-site"
git pull                      # ambil perubahan terbaru dari GitHub dulu
# ... edit file ...
git add -A                    # tandai semua perubahan
git commit -m "Catatan perubahan"
git push                      # upload ke GitHub, website otomatis update
```

Selalu `git pull` dulu sebelum mulai edit, terutama kalau sebelumnya ada yang edit lewat web GitHub.

## Memasang AdSense

Setelah dapat ID publisher dari AdSense (formatnya `ca-pub-...`), buka `_config.yml` dan isi:

```yaml
adsense_client: "ca-pub-1234567890123456"
```

Kode AdSense otomatis muncul di semua halaman yang sudah bukan draft.

## Menyambungkan domain waterfallbali.com

Belum dilakukan. Langkahnya:

1. Di Hostinger (DNS waterfallbali.com), ganti record A untuk `@` ke 4 IP GitHub ini:
   `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
2. Tambah record CNAME `www` yang mengarah ke `algosbiz.github.io`
3. Di repo, buka **Settings > Pages > Custom domain**, isi `waterfallbali.com`, lalu Save
4. Setelah sertifikat siap (bisa sampai 24 jam), centang **Enforce HTTPS**

## Catatan dari spreadsheet

Data diambil dari `Waterfall Bali Website Project - 2024.xlsx`. Yang sudah dirapikan otomatis:
- Salah ketik di meta title/description (misalnya Tegunungan, Bulelng, atrractions) dan titik dua di meta description
- H1 jadi Title Case
- URL yang salah ketik atau mengandung `?` atau `,` (misalnya `/tirta-buana-waterfall-in-buleleng`, `/juwuk-manis-waterfalls-in-jembrana`, `/how-can-i-find-a-good-cafe-nearby-the-waterfall`)

Yang masih perlu dicek saat menulis artikel:
- Meta description Tallest Waterfalls menyebut Sekumpul ada di Bangli, padahal Sekumpul ada di Buleleng
- Meta title Pengempu Waterfall menyebut Buleleng, padahal Pengempu ada di Tabanan
- Nama Guyangan (Nusa Penida) sudah dipakai konsisten, Peguyangan dan Guyungan disebut sebagai nama lain
- Beberapa meta description lebih dari 160 karakter (Kanto Lampo, Wanagiri, Nungnung, Restaurants)
