import type { Metadata } from "next";
import { Gabarito, Manrope, Noto_Sans_Thai } from "next/font/google";
import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth/session";
import { CartSync } from "@/components/cart/CartSync";
import "./globals.css";

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
});
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});
const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai", "latin"],
});

export const metadata: Metadata = {
  title: { default: "KKC — ร้านเสื้อผ้า", template: "%s | KKC" },
  description: "ร้านเสื้อผ้า KKC — เสื้อ กางเกง กระโปรง สั่งออนไลน์ รับสินค้าเร็ว",
};

const navLink =
  "rounded-full px-3 py-2 text-sm text-muted transition-colors duration-150 hover:bg-paper-2 hover:text-ink";

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();
  return (
    <html
      lang="th"
      className={`${gabarito.variable} ${manrope.variable} ${notoSansThai.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-sticky-nav border-b border-ink/10 bg-paper">
          <div className="container flex h-16 items-center justify-between">
            <Link
              href="/"
              aria-label="KKC หน้าหลัก"
              className="font-display text-2xl font-extrabold tracking-tight text-ink"
            >
              KKC
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              <Link href="/" className={navLink}>
                สินค้าทั้งหมด
              </Link>
              <Link href="/cart" className={navLink}>
                ตะกร้า
              </Link>
              {user ? (
                <>
                  <Link href="/account/orders" className={navLink}>
                    คำสั่งซื้อของฉัน
                  </Link>
                  {user.role === "admin" && (
                    <Link href="/admin" className={navLink}>
                      แอดมิน
                    </Link>
                  )}
                  <span className="hidden px-2 text-muted sm:inline">
                    {user.name}
                  </span>
                  <form action={logoutAction}>
                    <button type="submit" className={navLink}>
                      ออกจากระบบ
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className={navLink}>
                    เข้าสู่ระบบ
                  </Link>
                  <Link
                    href="/register"
                    className="ml-1 rounded-full bg-accent px-4 py-2 font-semibold text-accent-ink transition-colors duration-150 hover:bg-accent-2"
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
        <footer className="border-t border-ink/10">
          <div className="container flex flex-col gap-6 py-10">
            <p className="font-display text-5xl font-extrabold tracking-tight text-ink sm:text-6xl">
              KKC
            </p>
            <p className="text-sm text-muted">
              เสื้อ กางเกง กระโปรง · สั่งออนไลน์ ชำระผ่าน PromptPay หรือโอนธนาคาร
            </p>
            <p className="text-xs text-muted" data-credits>
              Photographs:{" "}
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Screen_printing_demonstration_at_TEDxUTM.jpg"
              >
                Ahmad Ali Karim
              </a>{" "}
              (CC0),{" "}
              <a
                className="underline"
                href="https://commons.wikimedia.org/wiki/File:Jeansfabric.jpg"
              >
                Thegreenj
              </a>{" "}
              (CC BY-SA 3.0)
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
