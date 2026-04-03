import type { Metadata } from "next";
import { Nunito_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { Shell } from "@/components/layout/shell";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PasswordGate } from "@/components/auth/password-gate";

const avenirAlt = Nunito_Sans({
  variable: "--font-avenir",
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Nightshift",
  description: "Linear issue tracker dashboard",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${avenirAlt.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex">
        <PasswordGate>
          <TooltipProvider>
            <SidebarProvider>
              <Sidebar />
              <Shell>{children}</Shell>
            </SidebarProvider>
          </TooltipProvider>
        </PasswordGate>
      </body>
    </html>
  );
}
