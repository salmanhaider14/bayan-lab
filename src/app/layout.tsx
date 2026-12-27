import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ServiceWorkerRegistrar } from "@/components/ServiceWorkerRegistrar";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=Newsreader:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap";

export const metadata: Metadata = {
  title: "Bayān Lab — Classical Arabic Root, Iʿrāb, Ṣarf & Manṭiq Studio",
  description:
    "Offline-first classical Arabic study studio for interactive morphological parsing, Form I–X ṣarf matrices, root families, iʿrāb quizzes, manṭiq argument structure, SM-2 drills, and live on-site dictionary integrations.",
};

const themeInitScript = `
(function() {
  try {
    var t = localStorage.getItem('bayan-lab:theme:v1');
    if (t === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body>
        <ThemeProvider>
          <ServiceWorkerRegistrar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
