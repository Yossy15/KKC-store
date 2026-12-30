# KKC — ร้านเสื้อผ้า

ร้านค้าออนไลน์เสื้อผ้า (เสื้อ / กางเกง / กระโปรง) สร้างด้วย Next.js + TypeScript + Tailwind + SQLite

## Setup

```bash
npm install
npm run db:seed   # สร้างฐานข้อมูล SQLite และข้อมูลเริ่มต้น (idempotent)
npm run dev       # http://localhost:3000
```

ตัวแปร `DATABASE_PATH` เปลี่ยนตำแหน่งไฟล์ SQLite ได้ (default: `./data/kkc.db`)

## Checks

```bash
npm run lint
npm run build
```
