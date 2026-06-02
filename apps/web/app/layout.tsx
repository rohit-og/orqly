import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orqly",
  description: "Operational infrastructure platform for AI workflows"
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
