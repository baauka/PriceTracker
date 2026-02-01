import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Трекер Расходов",
  description: "Отслеживайте ваши ежемесячные расходы по категориям",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}

