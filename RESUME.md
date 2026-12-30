# Resume prompt — copy block ด้านล่างไปวางใน session ใหม่ได้เลย

```text
อ่านไฟล์ HANDOFF.md ใน root ของ repo นี้ให้จบก่อน แล้วทำตามกฎและ workflow ที่ระบุไว้ในนั้น
(ถ้ายังไม่มีไฟล์นี้ ให้ clone https://github.com/Yossy15/KKC-store ก่อน)

งานต่อไป: <ใส่สิ่งที่อยากให้ทำที่นี่>
```

## ตัวอย่างการใช้

- ทำ feature ใหม่: `... งานต่อไป: เพิ่ม product variants (ไซส์/สี) ตาม roadmap ใน HANDOFF.md`
- แก้บั๊ก: `... งานต่อไป: แก้บั๊ก <อาการ> ในหน้า <หน้า>`
- ปรับ UI: `... งานต่อไป: ปรับหน้า <หน้า> ให้ <สิ่งที่ต้องการ> โดยยึด Hallmark theme Squeeze เดิม`

## หมายเหตุ

- `HANDOFF.md` คือ single source of truth — มีสถานะปัจจุบัน, สถาปัตยกรรม, design tokens, known issues, roadmap และรายชื่อไฟล์ที่ต้องอ่านครบแล้ว
- `PLAN.md` = สโคป 6 เฟสเดิม, `PROJECT.md` = สรุปเชิงเอกสาร (อ่านเพิ่มถ้าต้องการ context เชิงลึก)
- Session ใหม่ควรเรียกใช้ skills `ponytail` และ `hallmark` เหมือนเดิม (ถ้าเครื่องใหม่ยังไม่มี plugin ให้ install ก่อน)
