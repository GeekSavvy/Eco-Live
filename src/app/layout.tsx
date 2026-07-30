import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eco Lens",
  description: "See the carbon behind every product",
  applicationName: "Eco Lens",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Eco Lens",
    statusBarStyle: "black-translucent",
  },
  // icons intentionally omitted to stop the icon-192.png / apple-icon.png 404s
  // re-add later with a real /public/icon-192.png and /public/icon-512.png
};

export const viewport: Viewport = {
  themeColor: "#16a34a",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
