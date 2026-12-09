import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import SiteShell from "@/components/SiteShell";
export const metadata: Metadata = {
  metadataBase: new URL("https://josephmasonda.qzz.io"),
  title: {
    default: "Joseph Masonda — Development Communications",
    template: "%s | Joseph Masonda",
  },
  description:
    "Joseph Masonda is a development communications specialist in Dar es Salaam, Tanzania. He turns research and policy on adult learning and education into campaigns, films and stories across Africa.",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
