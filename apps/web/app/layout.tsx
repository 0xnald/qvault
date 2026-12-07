import type { Metadata } from "next";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/dm-sans/700.css";
import "@fontsource/geist-mono/400.css";
import "./globals.css";
import { Providers } from "../components/providers";
export const metadata: Metadata = {
  title: "QVault — Beyond the quantum threat.",
  description:
    "Explore QVault's private beta for post-quantum vault authorization on Elysium. Deposit and withdrawal access is waitlisted.",
  icons: { icon: "/brand/favicon.svg" },
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
