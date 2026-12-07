import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NammaNest AI — Bengaluru, better understood",
  description: "A thoughtful guide to Bengaluru neighbourhoods, sample homes and the next place that could feel like yours."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
