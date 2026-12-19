import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://tryzx.dev"),
  title: "Tryzx — terminal personnel",
  description: "Le portfolio de Tryzx sous forme de terminal interactif : projets, Discord, YouTube et GitHub.",
  alternates: { canonical: "/" },
  openGraph: { title: "Tryzx — terminal personnel", url: "/", locale: "fr_FR", type: "website" },
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect width='16' height='16' fill='black'/><path d='M3 4l4 4-4 4M8 12h5' stroke='white' fill='none'/></svg>" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, interactiveWidget: "resizes-content" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.theme||'dark'}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
