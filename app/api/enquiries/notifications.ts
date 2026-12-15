import type { SupabaseClient } from "@supabase/supabase-js"
import type { Enquiry } from "./validation"

type Channel = "email" | "telegram"

async function deliver(channel: Channel, enquiry: Enquiry) {
    const {
        TELEGRAM_BOT_TOKEN: token,
        TELEGRAM_CHAT_ID: chat,
        RESEND_API_KEY: key,
        ENQUIRY_FROM: from,
        ENQUIRY_TO: to,
    } = process.env
    const title = "New " + enquiry.campaign + " enquiry"
    const text = [
        title,
        enquiry.id,
        ...Object.entries(enquiry.answers).map(
            ([id, answer]) =>
                id +
                ": " +
                (typeof answer === "string"
                    ? answer
                    : Object.values(answer).join("\n")),
        ),
    ].join("\n\n")
    const options = { method: "POST", signal: AbortSignal.timeout(8000) }
    try {
        if (channel === "telegram") {
            if (!token || !chat) return "unconfigured"
            const response = await fetch(
                `https://api.telegram.org/bot${token}/sendMessage`,
                {
                    ...options,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        chat_id: chat,
                        text: text.slice(0, 4000),
                        link_preview_options: { is_disabled: true },
                    }),
                },
            )
            return response.ok && (await response.json()).ok === true
                ? "accepted"
                : "failed"
        }
        if (!key || !from || !to) return "unconfigured"
        const response = await fetch("https://api.resend.com/emails", {
            ...options,
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer " + key,
                "Idempotency-Key": enquiry.id,
            },
            body: JSON.stringify({
                from,
                to: [to],
                subject: title,
                text,
                reply_to: enquiry.email,
            }),
        })
        return response.ok && (await response.json()).id ? "accepted" : "failed"
    } catch {
        return "failed"
    }
}

export async function notify(db: SupabaseClient, enquiry: Enquiry) {
    await Promise.all(
        (["telegram", "email"] as const).map(async (channel) => {
            const status = await deliver(channel, enquiry)
            const { error } = await db
                .from("enquiries")
                .update({ [channel + "_status"]: status })
                .eq("id", enquiry.id)
            if (error)
                console.error(
                    "Notification status update failed",
                    channel,
                    enquiry.id,
                )
        }),
    )
}
