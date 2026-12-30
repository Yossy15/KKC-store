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
          className="rounded-control border border-card-ink/20 bg-card px-3 py-2.5 text-card-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-card-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        อีเมล
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-control border border-card-ink/20 bg-card px-3 py-2.5 text-card-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-card-ink"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        เบอร์โทรศัพท์ (ไม่บังคับ)
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          className="rounded-control border border-card-ink/20 bg-card px-3 py-2.5 text-card-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-card-ink"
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
          className="rounded-control border border-card-ink/20 bg-card px-3 py-2.5 text-card-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-card-ink"
        />
      </label>
      {state.error && (
        <p className="rounded-card bg-card p-3 text-sm text-error">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-accent py-3 font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "กำลังสมัคร..." : "สมัครสมาชิก"}
      </button>
      <p className="text-sm text-muted">
        มีบัญชีอยู่แล้ว?{" "}
        <Link href="/login" className="font-semibold text-ink underline">
          เข้าสู่ระบบ
        </Link>
      </p>
    </form>
  );
}
