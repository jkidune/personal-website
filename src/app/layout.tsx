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
  openGraph: {
    type: "website",
    siteName: "Joseph Masonda",
    title: "Joseph Masonda — Development Communications",
    description:
      "Research and policy, turned into stories people act on: campaigns, media, film and design for adult learning and education across Africa.",
  },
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
