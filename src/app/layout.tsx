import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Domain Expansion AR | Perform a Gesture. Enter Another World.",
  description:
    "Real-time browser-based augmented reality experience. Perform body gestures to trigger immersive 3D anime-inspired domain expansion environments. No download required.",
  keywords: ["AR", "augmented reality", "MediaPipe", "Three.js", "gesture recognition", "anime", "domain expansion"],
  authors: [{ name: "Domain Expansion AR" }],
  openGraph: {
    title: "Domain Expansion AR",
    description: "Perform a gesture. Enter another world.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
