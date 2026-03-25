import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "VeritasPath AI",
    template: "%s | VeritasPath AI",
  },
  description:
    "Legal-intake triage platform with simulator red-flag detection and compliance logging.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
