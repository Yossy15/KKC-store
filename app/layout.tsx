import type { Metadata } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth/session";
import { CartSync } from "@/components/cart/CartSync";
import "./globals.css";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai", "latin"],
});

export const metadata: Metadata = {
  title: { default: "KKC — ร้านเสื้อผ้า", template: "%s | KKC" },
  description: "ร้านเสื้อผ้า KKC — เสื้อ กางเกง กระโปรง",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  return (
    <html lang="th" className={`${notoSansThai.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <header className="border-b border-sand bg-cream">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-2xl font-bold tracking-tight">
              KKC
            </Link>
            <nav className="flex items-center gap-6 text-sm">
              <Link href="/" className="text-mute hover:text-ink">
                สินค้าทั้งหมด
              </Link>
              <Link href="/cart" className="text-mute hover:text-ink">
                ตะกร้า
              </Link>
              {user ? (
                <>
                  <Link href="/account/orders" className="text-mute hover:text-ink">
                    คำสั่งซื้อของฉัน
                  </Link>
                  {user.role === "admin" && (
                    <Link href="/admin" className="text-mute hover:text-ink">
                      แอดมิน
                    </Link>
                  )}
                  <span className="text-mute">{user.name}</span>
                  <form action={logoutAction}>
                    <button type="submit" className="text-mute hover:text-ink">
                      ออกจากระบบ
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-mute hover:text-ink">
                    เข้าสู่ระบบ
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-lg bg-ink px-3 py-1.5 text-cream"
                  >
                    สมัครสมาชิก
                  </Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <CartSync isLoggedIn={!!user} />
        <footer className="border-t border-sand py-8 text-center text-sm text-mute">
          KKC — ร้านเสื้อผ้า
        </footer>
      </body>
    </html>
  );
}
