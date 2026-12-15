import "server-only"
import { Webhook } from "standardwebhooks"
import { z } from "zod"

type Email = {
    to: string | undefined
    subject: string
    text: string
    html?: string
    replyTo: string
}

export async function sendEmail(message: Email, idempotencyKey: string) {
    const key = process.env.RESEND_API_KEY
    const from = process.env.RESEND_FROM_EMAIL || process.env.ENQUIRY_FROM
    if (!key || !from || !message.to) return { status: "unconfigured" } as const
    const { replyTo, ...content } = message
    try {
        const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${key}`,
                "Content-Type": "application/json",
                "Idempotency-Key": idempotencyKey,
            },
            body: JSON.stringify({ ...content, from, reply_to: replyTo }),
            signal: AbortSignal.timeout(8000),
        })
        if (!response.ok) return { status: "failed" } as const
        const { id } = await response.json()
        if (typeof id !== "string" || !id) return { status: "failed" } as const
        return { status: "accepted", id } as const
    } catch {
        return { status: "failed" } as const
    }
}

const eventSchema = z.object({
    type: z.string(),
    data: z.object({ email_id: z.string().min(1).optional() }),
})

export function verifyEvent(payload: string, headers: Headers, secret: string) {
    const event = new Webhook(secret).verify(payload, {
        "webhook-id": headers.get("svix-id") ?? "",
        "webhook-timestamp": headers.get("svix-timestamp") ?? "",
        "webhook-signature": headers.get("svix-signature") ?? "",
    })
    return eventSchema.parse(event)
}
