"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction, type AuthFormState } from "@/app/actions/auth";

const initial: AuthFormState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, initial);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        ชื่อ
        <input
          name="name"
          type="text"
          required
          autoComplete="name"
          className="rounded-lg border border-sand bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        อีเมล
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-lg border border-sand bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        เบอร์โทรศัพท์ (ไม่บังคับ)
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          className="rounded-lg border border-sand bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        รหัสผ่าน (อย่างน้อย 8 ตัวอักษร)
        <input
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="rounded-lg border border-sand bg-white px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay"
        />
      </label>
      {state.error && <p className="text-sm text-clay">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-ink px-4 py-2 text-cream disabled:opacity-50"
      >
        {pending ? "กำลังสมัคร..." : "สมัครสมาชิก"}
      </button>
      <p className="text-sm text-mute">
        มีบัญชีอยู่แล้ว?{" "}
        <Link href="/login" className="text-clay underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </form>
  );
}
