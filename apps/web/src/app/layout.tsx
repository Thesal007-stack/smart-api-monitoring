import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppApolloProvider } from "@/core/providers/apollo-provider";
import { SiteHeader } from "@/features/layout/components/site-header";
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
  title: "Smart API Monitoring",
  description: "Monitor REST and GraphQL APIs",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AppApolloProvider>
          <SiteHeader />
          {children}
        </AppApolloProvider>
      </body>
    </html>
  );
}
