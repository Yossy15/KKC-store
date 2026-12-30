import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="container max-w-md py-16">
      <h1 className="mb-8 font-display text-4xl font-extrabold tracking-tight">
        สมัครสมาชิก
      </h1>
      <RegisterForm />
    </div>
  );
}
