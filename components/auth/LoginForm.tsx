"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type AuthFormState } from "@/app/actions/auth";

const initial: AuthFormState = {};

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initial);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {next && <input type="hidden" name="next" value={next} />}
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
        รหัสผ่าน
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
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
        {pending ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </button>
      <p className="text-sm text-muted">
        ยังไม่มีบัญชี?{" "}
        <Link href="/register" className="font-semibold text-ink underline">
          สมัครสมาชิก
        </Link>
      </p>
    </form>
  );
}
