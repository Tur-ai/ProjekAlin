import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PrimaGraphia | Monte Carlo Laba Optimizer",
  description: "Simulasi Monte Carlo untuk optimasi laba percetakan PrimaGraphia",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
