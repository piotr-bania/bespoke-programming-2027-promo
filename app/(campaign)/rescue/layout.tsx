import type { Metadata } from "next"
import type { ReactNode } from "react"
import { rescueContent as copy, rescue } from "@/config/campaigns/rescue"

export const metadata: Metadata = {
    title: copy.title,

    description: copy.description,

    alternates: {
        canonical: copy.path,
    },

    openGraph: {
        type: "website",
        locale: "en_GB",
        siteName: rescue.notifications.brand,
        url: copy.path,
        title: copy.socialTitle,
        description: copy.socialDescription,
    },

    twitter: {
        card: "summary",
        title: copy.socialTitle,
        description: copy.shortDescription,
    },
}

export default function Rescue_Layout({ children }: { children: ReactNode }) {
    return <>{children}</>
}
