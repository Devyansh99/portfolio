import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Devyansh Agarwal, AI engineer",
  description:
    "Devyansh Agarwal is an AI engineer and CS & AI student at Plaksha University. Projects, research and experience.",
  openGraph: {
    title: "Devyansh Agarwal, AI engineer",
    description:
      "AI engineer and CS & AI student at Plaksha University. Projects, research and experience.",
    type: "website",
    siteName: "Devyansh Agarwal",
  },
  other: {
    "note-for-the-curious": "you read the source. respect. flag{view_source_never_lies}",
  },
  twitter: {
    card: "summary_large_image",
    title: "Devyansh Agarwal, AI engineer",
    description:
      "AI engineer and CS & AI student at Plaksha University. Projects, research and experience.",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Devyansh Agarwal",
  jobTitle: "AI Engineer",
  email: "mailto:devyanshag@gmail.com",
  affiliation: { "@type": "CollegeOrUniversity", name: "Plaksha University" },
  sameAs: [
    "https://github.com/Devyansh99",
    "https://www.linkedin.com/in/devyansh99/",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg text-ink">
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var t=location.hash.slice(1).split("/")[0];var d=document.documentElement;d.setAttribute("data-tab",["start","logs","skills","creations","research","about"].indexOf(t)>-1?t:"start");var th=localStorage.getItem("theme");if(th)d.setAttribute("data-theme",th);if(th==="mood"){var h=new Date().getHours();d.setAttribute("data-mood",h>=5&&h<10?"dawn":h>=10&&h<17?"day":h>=17&&h<20?"dusk":"night")}var fx=JSON.parse(localStorage.getItem("fx-settings")||"{}");if(fx.crt)d.setAttribute("data-crt","")}catch(e){}',
          }}
        />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </body>
    </html>
  );
}
