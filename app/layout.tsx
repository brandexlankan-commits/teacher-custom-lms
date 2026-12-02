import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansTamil = Noto_Sans_Tamil({
  variable: "--font-noto-sans-tamil",
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sciencehubjaffna.com"),
  title: {
    default: "Science Hub - Jaffna | Official Online Learning Portal",
    template: "%s | Science Hub - Jaffna",
  },
  description:
    "Official Learning Management System of Science Hub - Jaffna (Education changes the world) for Live Zoom Classes, Study Tutes, Past Lesson Recordings, and Timed Online Exams.",
  keywords: [
    "Science Hub Jaffna",
    "Jaffna Tuition",
    "Online Learning Portal",
    "Sri Lanka LMS",
    "Live Zoom Classes",
    "Science Hub",
  ],
  alternates: {
    canonical: "https://sciencehubjaffna.com",
  },
  openGraph: {
    type: "website",
    url: "https://sciencehubjaffna.com",
    siteName: "Science Hub - Jaffna",
    title: "Science Hub - Jaffna | Official Online Learning Portal",
    description:
      "Official Learning Management System of Science Hub - Jaffna (Education changes the world) for Live Zoom Classes, Study Tutes, Past Lesson Recordings, and Timed Online Exams.",
    images: [
      {
        url: "/logo.jpg",
        width: 800,
        height: 800,
        alt: "Science Hub - Jaffna Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Science Hub - Jaffna | Official Online Learning Portal",
    description:
      "Official Learning Management System of Science Hub - Jaffna for Live Zoom Classes, Study Tutes, Past Lesson Recordings, and Timed Online Exams.",
    images: ["/logo.jpg"],
  },
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansTamil.variable} h-full antialiased`}
    >
      <body
        style={{
          fontFamily:
            "var(--font-geist-sans), var(--font-noto-sans-tamil), sans-serif",
        }}
        className="min-h-full flex flex-col"
      >
        {children}
      </body>
    </html>
  );
}
