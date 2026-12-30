import { z } from "zod";

const phoneSchema = z
  .string({ error: "กรุณากรอกเบอร์โทร" })
  .trim()
  .regex(/^[0-9-]+$/, "รูปแบบเบอร์โทรไม่ถูกต้อง")
  .refine((v) => (v.match(/\d/g) ?? []).length >= 9, "เบอร์โทรต้องมีตัวเลขอย่างน้อย 9 หลัก");

const required = (label: string, max: number) =>
  z.string({ error: `กรุณากรอก${label}` }).trim().min(1, `กรุณากรอก${label}`).max(max, `${label}ยาวเกินไป`);

export const checkoutSchema = z.object({
  shippingName: required("ชื่อผู้รับ", 100),
  shippingPhone: phoneSchema,
  shippingAddress: required("ที่อยู่", 300),
  shippingSubdistrict: required("แขวง/ตำบล", 100),
  shippingDistrict: required("เขต/อำเภอ", 100),
  shippingProvince: required("จังหวัด", 100),
  shippingPostalCode: z
    .string({ error: "กรุณากรอกรหัสไปรษณีย์" })
    .trim()
    .regex(/^[0-9]{5}$/, "รหัสไปรษณีย์ต้องเป็นตัวเลข 5 หลัก"),
  paymentNote: z.string().trim().max(200).optional().or(z.literal("")),
  idempotencyKey: z.string().trim().min(8).max(64),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
