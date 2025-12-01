import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sora Sample App",
  description:
    "Sample frontend for generating videos with the OpenAI Sora models",
  icons: {
    icon: "/sora-2.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const systemThemeScript = `(() => {
    const storageKey = 'sora.theme';
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const getSystemTheme = () => (mediaQuery.matches ? 'dark' : 'light');
    const applyTheme = (theme) => {
      const isDark = theme === 'dark';
      const root = document.documentElement;
      root.classList.toggle('dark', isDark);
      root.style.colorScheme = isDark ? 'dark' : 'light';
    };
    const getStoredTheme = () => window.localStorage.getItem(storageKey);
    const getPreferredTheme = () => {
      const stored = getStoredTheme();
      if (stored === 'light' || stored === 'dark') return stored;
      return getSystemTheme();
    };
    applyTheme(getPreferredTheme());
    const listener = (event) => {
      if (getStoredTheme()) return;
      applyTheme(event.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener ? mediaQuery.addEventListener('change', listener) : mediaQuery.addListener(listener);
    window.__setSoraTheme = (theme) => {
      if (theme === 'system') {
        window.localStorage.removeItem(storageKey);
        applyTheme(getSystemTheme());
        return;
      }
      if (theme === 'light' || theme === 'dark') {
        window.localStorage.setItem(storageKey, theme);
        applyTheme(theme);
      }
    };
  })();`;

  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased h-full bg-background text-foreground`}
      >
        <script
          dangerouslySetInnerHTML={{ __html: systemThemeScript }}
        />
        {children}
      </body>
    </html>
  );
}
