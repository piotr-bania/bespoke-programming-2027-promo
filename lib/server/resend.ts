import "server-only"
import { Resend } from "resend"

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
    const { data, error } = await new Resend(key).emails.send(
        { ...message, to: message.to, from },
        { idempotencyKey, signal: AbortSignal.timeout(8000) },
    )
    if (error || !data?.id) return { status: "failed" } as const
    return { status: "accepted", id: data.id } as const
}

export function verifyEvent(payload: string, headers: Headers, secret: string) {
    return new Resend(process.env.RESEND_API_KEY).webhooks.verify({
        payload,
        webhookSecret: secret,
        headers: {
            id: headers.get("svix-id") ?? "",
            timestamp: headers.get("svix-timestamp") ?? "",
            signature: headers.get("svix-signature") ?? "",
        },
    })
}
