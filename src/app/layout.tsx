import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { APP_NAME } from "@/config/app";
import { readTheme } from "@/lib/theme";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: APP_NAME,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "Plateforme Koumakaan : suivi de la collecte de voix en pular, soussou et malinké, gestion des missions et export des enregistrements validés.",
};

// Light unless the user chose dark: the cookie is read on the server so the first paint is right.
async function ThemedDocument({ children }: { children: ReactNode }) {
  const theme = await readTheme();
  return (
    <html
      lang="fr"
      data-theme={theme}
      className={`${poppins.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <Suspense fallback={null}>
      <ThemedDocument>{children}</ThemedDocument>
    </Suspense>
  );
}
