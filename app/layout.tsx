import type { Metadata } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-thai",
  subsets: ["thai", "latin"],
});

export const metadata: Metadata = {
  title: { default: "KKC — ร้านเสื้อผ้า", template: "%s | KKC" },
  description: "ร้านเสื้อผ้า KKC — เสื้อ กางเกง กระโปรง",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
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
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-sand py-8 text-center text-sm text-mute">
          KKC — ร้านเสื้อผ้า
        </footer>
      </body>
    </html>
  );
}
