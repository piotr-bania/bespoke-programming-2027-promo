import type { Metadata } from "next"
import type { ReactNode } from "react"

export const metadata: Metadata = {
    title: "Software Rescue",

    description:
        "Your developer disappeared? Your website stopped working? Your software never got finished? I fix what others leave behind. Free consultation. No obligation.",

    alternates: {
        canonical: "/rescue",
    },

    openGraph: {
        type: "website",
        locale: "en_GB",
        siteName: "Bespoke Programming",
        url: "/rescue",
        title: "The jobs other developers walk away from.",
        description:
            "Broken websites. Abandoned projects. Unfinished software. I fix what others leave behind.",
    },

    twitter: {
        card: "summary",
        title: "The jobs other developers walk away from.",
        description:
            "I fix what others leave behind. Free consultation. No obligation.",
    },
}

export default function Rescue_Layout({ children }: { children: ReactNode }) {
    return <>{children}</>
}
