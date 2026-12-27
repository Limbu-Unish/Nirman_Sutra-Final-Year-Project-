import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "NirmanSutra: Design-first construction ecosystem",
    template: "%s | NirmanSutra",
  },
  description:
    "Lock the design and BOQ first, pay only for verified milestones, and track every site log. A construction platform for homeowners, engineers, contractors and site workers in Nepal.",
};

export const viewport: Viewport = {
  themeColor: "#0f9688",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
