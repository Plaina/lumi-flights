import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lumi Flights BFF",
  description: "Backend for Frontend do Lumi Flights",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}
