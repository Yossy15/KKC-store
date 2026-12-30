# Handoff — ทำงานต่อจากจุดนี้

ไฟล์นี้คือจุดเริ่มต้นสำหรับ session ถัดไป อ่านให้จบก่อนลงมือ **ห้ามเดา state — ตรวจสอบของจริงทุกครั้ง**

## สถานะปัจจุบัน (ณ commit ล่าสุด)

- Repo: `Yossy15/KKC-store` (public) — local path `/home/yossy/Documents/project/KKC`
- ทั้ง 6 เฟสใน `PLAN.md` เสร็จครบ + redesign ด้วย Hallmark theme **Squeeze** เสร็จแล้ว
- ทุก commit ผ่าน Codex review แล้ว; `sloplint` clean; `npm run build` ผ่าน
- **ยังไม่ได้ทดสอบ flow จริงใน browser** (checkout → order → admin review) — ควร smoke test ก่อนถือว่าเสร็จสมบูรณ์
- **Render tier ของ Hallmark รันไม่ได้** (ไม่มี Chrome/puppeteer บนเครื่อง) — sloplint static ผ่านแล้วแต่ layout ยังไม่ถูก render-check

## วิธีตรวจสอบ state ก่อนทำอะไร

```bash
cd /home/yossy/Documents/project/KKC
git log --oneline -5          # ดู commit ล่าสุด
git status                    # ต้อง clean (ถ้าไม่ clean ถาม user ก่อน)
npm run build                 # build ต้องผ่าน
npm run lint                  # lint ต้องผ่าน
node <hallmark>/scripts/sloplint.mjs app components   # หลังแก้ UI ต้อง clean
```

Hallmark skill dir:
`~/.local/share/devin/cli/plugins_cache/cache/github.com_nutlope_hallmark-*/<hash>/skills/hallmark/`

## สถาปัตยกรรม (อ่านก่อนแก้)

- **App Router + route groups:** `(store)` = หน้าร้าน, `(auth)` = login/register, `admin/` = แอดมิน, `checkout/` อยู่นอก group
- **DB:** SQLite ผ่าน `lib/db.ts` (`better-sqlite3`), schema `lib/schema.sql`, seed `scripts/seed.ts` (`npm run db:seed`)
- **Auth:** `lib/auth/session.ts` (cookie session), `lib/auth/guards.ts` (`requirePageUser`, `requirePageAdmin`)
- **Repositories:** `lib/repositories/{user,session,product,cart,order}.ts` — business logic ทั้งหมดอยู่ตรงนี้ อย่าเขียน SQL กระจายใน page
- **Server actions:** `app/actions/{auth,cart,checkout,admin}.ts` — ทุก mutation ผ่านตรงนี้
- **Order state machine:** `lib/order-status.ts` (`ALLOWED_TRANSITIONS`, label ไทย) — ห้ามเพิ่ม transition นอกนี้
- **Money/format:** `lib/money.ts`, `lib/payment.ts` (PromptPay payload + BANK_INFO)
- **Validation:** `lib/validation/checkout.ts` (Zod + ข้อความไทย)

## Design system ปัจจุบัน (สำคัญ — ห้ามย้อนกลับ)

- Tokens อยู่ใน `app/tokens.css` (Hallmark scaffold, `@theme static`) + `app/base.css`
- **ห้ามใช้ชื่อสีเก่า** (`cream`, `ink` แบบเดิม, `clay`, `sand`, `mute`, `bg-white`) — ถูกลบแล้ว จะไม่มีผล
- ชื่อ token ที่ใช้ได้: `paper`, `paper-2`, `paper-3` (เขียว), `ink`/`ink-2`/`muted` (ตัวหนังสือบนเขียว), `card`/`card-ink` (พื้นครีม + ตัวหนังสือเข้ม), `accent`/`accent-2`/`accent-ink` (พีช), `rule`, `focus`, `error`, `success`
- Utility ที่มี: `font-display`, `font-body`, `text-display`, `text-section`, `text-title`, `text-lead`, `rounded-card`, `rounded-control`, `rounded-pill`, `shadow-card`, `container`, `num`
- **ภาษาไทย fallback:** Gabarito/Manrope ไม่มี glyph ไทย → Noto Sans Thai แทน (ตั้งใจไว้แล้ว)
- หลังแก้ UI ต้องรัน `sloplint.mjs app components` ให้ clean และแก้ใน `globals.css` stamp ถ้าเปลี่ยนโครงหน้า

## กฎการทำงาน (จาก user + ประวัติ)

1. **Workflow เดิม:** Codex วางแผน/รีวิว → Devin เขียนโค้ด → ส่ง Codex รีวิว → ผ่านแล้วค่อย push
   - ถ้างานใหญ่: ขอให้ Codex (MCP `codex`) วางแผนก่อน แล้วค่อยลงมือ
   - ทุกเฟสจบต้อง `mcp_call_tool` ให้ Codex รีวิว (list tools ก่อนเสมอ)
2. **ponytail mode:** โค้ดน้อยที่สุดที่ครบ, ไม่สร้าง abstraction ล่วงหน้า, shortcut มี comment
3. **ภาษา:** UI/copy เป็นภาษาไทย, commit message + code comment เป็นอังกฤษตาม convention เดิม
4. **ห้ามเดา:** อ่านไฟล์จริงก่อนแก้; ทุก state (env, db, order status) ตรวจจากโค้ดจริง
5. **Commit style:** conventional สั้นๆ + trailer `Generated with [Devin]` + `Co-Authored-By: Devin <158243242+devin-ai-integration[bot]@users.noreply.github.com>` — ดู `git log` เป็นตัวอย่าง

## Env vars ที่ต้องมี (local + production)

```
ADMIN_PASSWORD   # ใช้ตอน npm run db:seed เท่านั้น
PROMPTPAY_ID     # เบอร์/เลขบัตรประชาชน → QR
BANK_NAME / BANK_ACCOUNT_NUMBER / BANK_ACCOUNT_NAME
DATABASE_PATH    # optional, default ./data/kkc.db
```

Local admin: `admin@kkc.local` / `Admin1234!` (อยู่ใน local db เท่านั้น)

## Known issues / ของที่ยังไม่ verify

- [ ] ยังไม่เคยกด flow จริง: guest add to cart → login merge → checkout → admin confirm payment → status update
- [ ] Render tier Hallmark ไม่ได้รัน (ไม่มี Chrome) — layout hero/section อาจต้องปรับหลังเห็นจริง
- [ ] `data-slot="hero"` เป็นรูป stand-in จาก Wikimedia (มือพิมพ์ลายผ้า) — รอรูปจริงของร้าน; product cards ไม่มีรูปจะแสดงชื่อหมวดเป็น type
- [ ] ภาษาไทยใน heading ใช้ Noto Sans Thai ไม่ใช่ Gabarito — ถ้า user อยากได้ไทยที่เข้ากับ theme ต้องหา Thai display face ใหม่
- [ ] Cart page มีข้อความเก่า? — เช็ค `CartView.tsx` ล่าสุด (เพิ่งเพิ่มปุ่มไป checkout)

## คำแนะนำที่ยังไม่ได้ทำ (pending decision)

- **`data/` ไม่ควรอยู่ใน repo** — `data/kkc.db*` ถูก commit ไปแล้ว (public repo) มี password hash + session tokens ใน git history; ยังเคยทำให้ dev server อ่าน db คนละ inode กับ script จน session หาย (แก้ด้วยการ restart) — **ยังไม่ได้แก้** ถ้า user สั่ง:
  1. `git rm --cached data/` + เพิ่ม `data/` ใน `.gitignore` แล้ว commit
  2. session/password hash ที่ leak แล้วอยู่ใน history ถาวร — จะลบต้อง rewrite history (force push) หรือยอมรับว่าเป็น test data
  3. หลัง untrack แล้ว `npm run db:seed` ใหม่บนเครื่องจริงเพื่อสร้าง admin
- Local db ปัจจุบันมี test data จาก E2E: user `e2e@test.com`/`Test1234!`, order `KKC-20261230-697D4E` (status `paid`) — `git status` มี `data/kkc.db*` modified ค้างอยู่ตั้งใจไม่ commit

## งานที่เหลือ / Roadmap (ถ้า user ขอ)

เรียงตามความน่าจะเป็น:

1. **Smoke test flow จริง** ใน browser (dev server `npm run dev` → localhost:3000)
2. **Product variants** (ไซส์/สี) — ต้องเพิ่มตาราง + แก้ cart/order schema
3. **Payment upload** — ลูกค้าแนบสลิป, เก็บไฟล์ใน `public/uploads` หรือ external
4. **คูปอง**, **แจ้งเตือน email/LINE**, **รีวิวสินค้า** (ตาราง `reviews` มีอยู่แล้ว)
5. **ระบบขนส่งจริง** (ตอนนี้ shipping fee คงที่)
6. **รูปสินค้าจริง** + เปลี่ยน hero slot

## ไฟล์สำคัญที่ต้องอ่านก่อนแตะ feature ใหม่

```
PLAN.md                              # สโคป 6 เฟส + schema + out-of-scope
PROJECT.md                           # สรุปบทบาท/skill/ฟีเจอร์ (สำหรับคนอ่าน)
app/(store)/page.tsx                 # catalog + hero (Hallmark)
components/catalog/ProductCard.tsx   # card สินค้า
lib/repositories/order.ts            # order logic ทั้งหมด (transition, review, stats)
lib/order-status.ts                  # state machine + label ไทย
app/actions/checkout.ts              # placeOrder (idempotency, stock)
app/actions/admin.ts                 # product CRUD + payment review
lib/upload.ts                        # อัปโหลดรูปสินค้า
lib/schema.sql                       # schema ทั้งหมด
scripts/seed.ts                      # seed ข้อมูลเริ่มต้น
app/globals.css                      # Hallmark stamp + theme overrides
```

## เมื่อจบงานแต่ละครั้ง

1. `npm run build` + `npm run lint` ผ่าน
2. ถ้าแตะ UI: `sloplint.mjs app components` clean
3. ถ้าเป็น feature ใหญ่: ส่ง Codex รีวิวก่อน commit
4. Commit + push `origin main` (remote: `Yossy15/KKC-store`)
5. อัปเดต `PROJECT.md` ถ้าฟีเจอร์/โครงสร้างเปลี่ยน
