import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lớp Học Ảo Kinh Tế Chính Trị Mác - Lênin (MLN122)",
  description: "Trải nghiệm học tập thông minh chuyên đề Giá trị thặng dư cùng Giảng viên ảo Live2D Shizuku.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="h-full scroll-smooth antialiased">
      <head>
        {/* Load Live2D Cubism Core BEFORE hydration/Pixi loading */}
        <Script
          src="https://cubism.live2d.com/sdk-web/bin/Core/live2dcubismcore.min.js"
          strategy="beforeInteractive"
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-full bg-slate-950 text-slate-100 flex flex-col font-sans`}>
        {children}
      </body>
    </html>
  );
}
