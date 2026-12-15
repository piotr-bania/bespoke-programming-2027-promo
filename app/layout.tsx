import "./globals.css"
import "./globals.scss"

import type { Metadata } from "next"

import Analytics from "@/components/Analytics"
import Navbar from "@/components/layout/Navbar"

export const metadata: Metadata = {
    metadataBase: new URL("https://promo.bespokeprogramming.net"),

    title: {
        default: "Bespoke Programming",
        template: "%s | Bespoke Programming",
    },

    description:
        "Independent software development. Bespoke websites, business applications, software rescue and automation. Based in London, UK.",

    applicationName: "Bespoke Programming",
    authors: [{ name: "Bespoke Programming" }],
    creator: "Bespoke Programming",
    publisher: "Bespoke Programming",

    robots: {
        index: true,
        follow: true,
    },

    openGraph: {
        type: "website",
        locale: "en_GB",
        siteName: "Bespoke Programming",
        title: "Bespoke Programming",
        description:
            "Independent software development. Real software. Real accountability.",
    },
}

export default function Root_Layout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" suppressHydrationWarning={true}>
            <body
                suppressHydrationWarning={true}
                className="grid min-h-dvh grid-rows-[1fr_auto_1fr]"
            >
                <Navbar />
                <main>{children}</main>
                <Analytics />
            </body>
        </html>
    )
}
