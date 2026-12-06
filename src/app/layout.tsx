import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KAAM-SETU | Digital Professional Identity for Skilled Workers",
  description:
    "Digital QR identity cards, verified work history, and AI-powered job matching for India's informal skilled workforce.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col bg-[#0b0f17] text-zinc-100 selection:bg-violet-500/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
