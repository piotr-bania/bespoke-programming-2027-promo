import type { Campaign } from "@/types/conversation"

const headline = "The jobs other developers"
const highlight = "walk away from"
const introduction =
    "Your developer disappeared? Your website stopped working? Your software never got finished?"
const promise = "I fix what others leave behind."
const reassurance = "Free consultation. No obligation."

export const rescueContent = {
    headline,
    highlight,
    introduction,
    promise,
    title: "Software Rescue",
    path: "/rescue",
    socialTitle: `${headline} ${highlight}.`,
    description: [introduction, promise, reassurance].join(" "),
    socialDescription:
        "Broken websites. Abandoned projects. Unfinished software. " + promise,
    shortDescription: promise + " " + reassurance,
}

export const rescue: Campaign = {
    id: "rescue",
    trigger: "Tell me what happened",
    reassurance,
    notifications: {
        subject: "New software rescue enquiry",
        confirmationSubject: "I’ve received your software rescue enquiry",
        confirmationMessage:
            "Thank you for getting in touch. I’ll review what happened and reply personally. If you have more details to share, just reply to this email.",
        replyTo: "piotr@bespokeprogramming.net",
        brand: "Bespoke Programming",
        signature: "Piotr",
    },
    nodes: [
        {
            id: "problem",
            type: "choice",
            content: "Tell me what happened.",
            options: [
                "My developer disappeared.",
                "My website stopped working.",
                "My software never got finished.",
                "Something else.",
            ],
            next: "details",
        },
        {
            id: "details",
            type: "text",
            content: "Can you tell me a little more?",
            website: true,
            next: "urgency",
        },
        {
            id: "urgency",
            type: "choice",
            content: "How soon do you need this resolved?",
            options: [
                "As soon as possible.",
                "Within 7 days.",
                "Within a month.",
                "No particular rush.",
            ],
            next: "budget",
        },
        {
            id: "budget",
            type: "choice",
            content: "Do you have a budget in mind?",
            options: [
                "Under £500.",
                "£500–£1,500.",
                "£1,500–£3,000.",
                "Over £3,000.",
                "Not sure yet.",
            ],
            next: "contact",
        },
        {
            id: "contact",
            type: "contact",
            content: "How can I get in touch?",
            next: "thanks",
        },
        {
            id: "thanks",
            type: "confirmation",
            content: "Thank you. I'll be in touch personally.",
        },
    ],
}
