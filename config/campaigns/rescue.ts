import type { Campaign } from "@/types/conversation"

export const rescue: Campaign = {
    id: "rescue",
    trigger: "Tell me what happened",
    reassurance: "Free consultation. No obligation.",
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
