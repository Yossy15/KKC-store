import { LoginForm } from "@/components/auth/LoginForm";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  return (
    <div className="container max-w-md py-16">
      <h1 className="mb-8 font-display text-4xl font-extrabold tracking-tight">
        เข้าสู่ระบบ
      </h1>
      <LoginForm next={typeof next === "string" ? next : undefined} />
    </div>
  );
}
