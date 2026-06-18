import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  variable: '--font-poppins', // Daftarkan sebagai variabel CSS
});

export const metadata: Metadata = {
  title: "Crypto Screener",
  description: "A real-time cryptocurrency market screener built with Next.js and TypeScript.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
return (
    <html lang="en">
      {/* Terapkan font ke body */}
      <body className={poppins.className}>
        {children}
      </body>
    </html>
  );
}
