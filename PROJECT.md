# KKC — บันทึกโปรเจกต์

สรุปรายละเอียดการพัฒนา KKC ร้านเสื้อผ้าออนไลน์ (เสื้อ / กางเกง / กระโปรง) ตั้งแต่เริ่มต้นจนถึงงาน redesign ปัจจุบัน

## ภาพรวม

- **Repo:** [github.com/Yossy15/KKC-store](https://github.com/Yossy15/KKC-store) (public)
- **Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + SQLite (`better-sqlite3`)
- **Auth:** cookie session + bcryptjs
- **ชำระเงิน:** PromptPay QR + โอนธนาคาร (แอดมินยืนยันเอง ไม่มี payment gateway)
- **ภาษา UI:** ไทยทั้งหมด

## บทบาทของ Codex และ Devin

เวิร์กโฟลว์ของโปรเจกต์นี้แบ่งหน้าที่ชัดเจน:

| ตัว | หน้าที่ |
| --- | --- |
| **Codex** | วางแผน (เขียน `PLAN.md` แบ่ง 6 เฟส + schema SQLite), รีวิวโค้ดทุกเฟสก่อน merge, หา bug ด้านความปลอดภัยและ edge case |
| **Devin** | เขียนโค้ดทั้งหมด, ออกแบบ UI, เรียกใช้ skill (ponytail, hallmark ฯลฯ), แก้ findings จากรีวิวของ Codex, commit/push ขึ้น GitHub |

Codex ไม่ได้แก้โค้ดเอง — ทุก commit เป็นฝีมือ Devin โดยมี Codex เป็น reviewer อย่างเดียว

## Skill ที่ใช้ในโปรเจกต์

| Skill | ใช้ทำอะไร | ผลลัพธ์ |
| --- | --- | --- |
| **ponytail** (ระดับ full) | โหมด dev ตลอด session — เขียนโค้ดน้อยที่สุดที่แก้ปัญหาได้ครบ ไม่สร้าง abstraction/feature ที่ไม่มีใครขอ | โค้ดกระชับ, ไม่มี dead code, ทุก shortcut มี comment `shortcut:` |
| **hallmark** | ออกแบบหน้าเว็บทั้ง redesign — รัน theme process เต็มรูปแบบ (deal theme, scaffold tokens, sweep sloplint) | ได้ theme **Squeeze**: พื้นเขียวป่า (drenched), accent พีช, Gabarito 800 + Manrope, card ครีม radius 24px |
| **unslop** | โหลดไว้พร้อมใช้สำหรับ polish UI ที่ดู AI-generated | โหลดแล้วแต่ยังไม่ได้รันเป็น pass แยก (hallmark ครอบคลุมส่วนใหญ่แล้ว) |
| **hairline-create** | โหลดไว้สำหรับวาดฟิกเกอร์ isometric ตอบสนอง pointer | โหลดแล้วแต่ยังไม่ได้ใช้ (ยังไม่มี brief สำหรับฟิกเกอร์) |

## ฟีเจอร์ที่เสร็จแล้ว

### 6 เฟสหลัก (วางแผนโดย Codex, เขียนโดย Devin)

**Phase 1 — Foundation & Catalog**
- SQLite schema: users, sessions, products, orders, order_items, order_status_history, payment_reviews, cart_items, categories
- Seed ข้อมูลเริ่มต้น + หมวด เสื้อ/กางเกง/กระโปรง
- หน้าร้าน + หน้าสินค้า + ระบบ token สีเดิม (ต่อมาแทนที่ด้วย Hallmark)

**Phase 2 — Auth & Sessions**
- สมัคร/เข้าสู่ระบบ (bcryptjs + cookie session)
- แก้จากรีวิว Codex: open redirect (`/\` และ `//` bypass), bcrypt timing oracle (เพิ่ม `DUMMY_HASH`), บังคับ `ADMIN_PASSWORD` ตอน seed

**Phase 3 — Cart + Guest Merge**
- ตะกร้าสำหรับ guest ใน localStorage, สำหรับสมาชิกใน DB
- Merge ตะกร้าอัตโนมัติตอน login ด้วย **Web Locks API** (กัน merge ซ้ำข้าม tab)

**Phase 4 — Checkout & PromptPay**
- Checkout: ที่อยู่จัดส่ง + ฟอร์มชำระเงิน
- หน้า "สั่งซื้อสำเร็จ" พร้อม QR PromptPay (`qrcode`) + รายละเอียดบัญชีธนาคาร
- Idempotency key กันสั่งซื้อซ้ำ, stock race handling

**Phase 5 — Customer Orders**
- รายการคำสั่งซื้อ + หน้ารายละเอียด + timeline สถานะภาษาไทย
- ดูได้เฉพาะคำสั่งซื้อของตัวเอง (กัน IDOR)

**Phase 6 — Admin & Hardening**
- แดชบอร์ดสถิติ, CRUD สินค้า + อัปโหลดรูป (`lib/upload.ts`)
- รีวิวการชำระเงิน: ยืนยัน/ปฏิเสธ (บังคับเหตุผลตอนปฏิเสธ)
- State machine เปลี่ยนสถานะ + restock เมื่อยกเลิก + audit history
- แก้จากรีวิว Codex: `pending → paid` bypass (จำกัด transition), ลบ client-controlled `existing_image_path`

### Hallmark redesign (commit `a6359b2`)

- Theme **Squeeze** (deal 2/3): `--color-paper` เขียว `oklch(41% 0.100 154)`, ink ครีม, card ครีมอุ่น, accent พีช, radius-card 24px
- `app/tokens.css` + `app/base.css` จาก `theme.mjs scaffold`, stamp Hallmark อยู่หัว `globals.css`
- หน้าแรก: hero แบบ **Stage** (หัวข้อ + lead + CTA, รูป 62vh), tiles 3 หมวดพร้อมจำนวนสินค้าจริง, product grid, แบนด์ facts พื้นครีม, footer แบบ mast + เครดิตรูป
- Nav edge-aligned sticky, footer mast ตัว KKC ใหญ่
- ทุกหน้า (สินค้า/ตะกร้า/checkout/auth/orders/admin) ย้ายมาใช้ token ใหม่
- **แก้บั๊กจริง:** ตะกร้าไม่มียทางไป `/checkout` เลย — เพิ่มปุ่ม "ไปชำระเงิน"
- `sloplint`: clean (0 FAIL / REFLEX / WARN)
- Log: `.hallmark/log.json`

## ฟีเจอร์ในอนาคต (out of scope ของ PLAN)

| ฟีเจอร์ | หมายเหตุ |
| --- | --- |
| Product variants (ไซส์/สี) | schema ปัจจุบันมี stock ต่อสินค้าเดียว ยังไม่มี variant table |
| คูปอง/ส่วนลด | ยังไม่มีตาราง coupons |
| แจ้งเตือน (email/LINE) | ยังไม่มี mailer เลย |
| Payment upload | ลูกค้าแนบสลิปเองได้ (ตอนนี้ให้ใส่เลขอ้างอิงเฉยๆ) |
| รีวิวสินค้า | มีตาราง `reviews` ใน schema แต่ยังไม่ได้ใช้ |
| ระบบขนส่งจริง | ตอนนี้ค่าส่งเป็นค่าคงที่ใน order |
| รูปสินค้าจริง | `data-slot="hero"` รอรูปจริง; product cards แสดงชื่อหมวดเป็น type ถ้าไม่มีรูป |
| Render tier / screenshot review | เครื่อง dev ไม่มี Chrome+puppeteer — sloplint static ผ่านแล้วแต่ยังไม่ได้ render-check |

## การ Deploy

ตัวแปร env ที่ต้องตั้ง:

```bash
ADMIN_PASSWORD=...      # ตอน npm run db:seed (สร้าง admin@kkc.local)
PROMPTPAY_ID=...        # เบอร์/เลขบัตรประชาชน สำหรับ QR
BANK_NAME=...
BANK_ACCOUNT_NUMBER=...
BANK_ACCOUNT_NAME=...
DATABASE_PATH=...       # optional, default ./data/kkc.db
```

```bash
npm install
npm run db:seed
npm run build && npm start
```

Checks: `npm run lint`, `npm run build`

## ข้อควรรู้

- ภาษาไทย render ด้วย **Noto Sans Thai** (fallback) เพราะ Gabarito/Manrope ไม่มี glyph ไทย — หัวข้อไทยจะดูต่างจาก Latin เล็กน้อย
- Admin login local: `admin@kkc.local` / `Admin1234!` (สร้างใน local db เท่านั้น)
- Payment เป็น manual review ทั้งหมด — ไม่มี webhook หรือ auto-confirm
