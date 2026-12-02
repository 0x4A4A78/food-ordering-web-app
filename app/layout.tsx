import type { Metadata } from "next";
import { Mali, Noto_Sans_Thai } from "next/font/google";
import "./globals.css";

const notoThai = Noto_Sans_Thai({ variable: "--font-body", subsets: ["thai", "latin"] });
const mali = Mali({ variable: "--font-display", weight: ["500", "600", "700"], subsets: ["thai", "latin"] });

export const metadata: Metadata = {
  title: "ครัวหน้าซอย | สั่งอาหารออนไลน์",
  description: "สั่งอาหารตามสั่งและติดตามคิวได้ทันที",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${notoThai.variable} ${mali.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
