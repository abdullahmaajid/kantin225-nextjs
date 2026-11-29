import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Kantin 225 - Sistem Kasir & Manajemen Kantin",
  description: "Modern F&B POS & Management System for Kantin 225",
  icons: {
    icon: "/image/K3MERAH.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={`${jakarta.className} bg-[#F7F5F2] text-stone-800 antialiased`}>
        {children}
      </body>
    </html>
  );
}
