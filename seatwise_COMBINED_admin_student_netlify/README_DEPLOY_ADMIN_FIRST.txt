SEATWISE ADMIN NETLIFY BACKEND - DEPLOY FIRST

Tujuan:
- Ini admin portal + backend database.
- Ia menggunakan Netlify Functions + Netlify Blobs.
- Semua booking dari student akan masuk ke admin ini.

Cara deploy:
1. Upload folder ini ke GitHub repository baru, contoh: seatwise-admin.
2. Di Netlify, pilih Add new site > Import from Git.
3. Pilih repository seatwise-admin.
4. Build command boleh kosong atau biarkan npm run build.
5. Publish directory: public
6. Functions directory: netlify/functions
7. Deploy.
8. Selepas siap, buka link admin Netlify.
9. Copy API URL yang dipaparkan di admin page, contoh:
   https://seatwise-admin.netlify.app/.netlify/functions/seatwise

Penting:
- Deploy admin ini dahulu.
- Selepas itu, masukkan API URL admin ke student file: public/js/config.js.
