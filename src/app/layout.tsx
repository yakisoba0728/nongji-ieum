import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "농지이음 | 농지 세대교체 도우미",
  description:
    "농지와 농가 정보를 입력하면 직접경작·임대·청년농승계·법인전환을 비교해 가장 합리적인 길을 알려주는 농지 세대교체 의사결정 앱.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
