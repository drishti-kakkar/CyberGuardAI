import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/ui/Navbar";
 
export const metadata: Metadata = {
  title: "CyberGuard AI — Scam Detection Engine",
  description: "Real-time AI-powered scam, phishing, and fraud detection. Analyze any message, URL, or screenshot instantly.",
  keywords: "scam detector, phishing detection, fraud alert, cybersecurity AI",
};
 
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Navbar />
        <main style={{ paddingTop: "64px" }}>
          {children}
        </main>
      </body>
    </html>
  );
}