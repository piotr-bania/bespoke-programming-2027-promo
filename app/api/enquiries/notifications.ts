import "server-only"
import type { SupabaseClient } from "@supabase/supabase-js"
import { sendEmail } from "@/lib/server/resend"
import { sendTelegram } from "@/lib/server/telegram"
import type { Enquiry } from "./validation"

function confirmation(enquiry: Enquiry) {
    const copy = enquiry.config.notifications
    const reference = "Reference " + enquiry.id
    const text = [
        copy.brand,
        copy.confirmationMessage,
        copy.signature,
        reference,
    ].join("\n\n")
    // Only trusted campaign copy and a validated UUID enter the HTML email.
    const html = `<!doctype html><html lang="en"><body style="margin:0;background:#07030f;color:#fbfafe;font:16px/1.6 Arial,sans-serif">
 <div style="max-width:540px;margin:auto;padding:36px 24px">
 <div style="height:5px;background:#6526d1;background-image:linear-gradient(90deg,#6526d1,#d02670)"></div>
 <p style="font-weight:bold;text-transform:uppercase;letter-spacing:1px">${copy.brand}</p>
 <h1 style="font: bold 28px/1.2 Georgia,serif">${copy.confirmationSubject}</h1>
 <p>${copy.confirmationMessage}</p>
 <p>${copy.signature}<br><a style="color:#c4a8ff" href="mailto:${copy.replyTo}">${copy.replyTo}</a></p>
 <p style="color:#b8b7bd;font-size:12px">${reference}</p>
 </div></body></html>`
    return {
        subject: copy.confirmationSubject,
        text,
        html,
        to: enquiry.email,
        replyTo: copy.replyTo,
    }
}

export async function notify(db: SupabaseClient, enquiry: Enquiry) {
    const { id, answers, config, utm } = enquiry
    const { subject } = config.notifications
    const text = [
        subject,
        id,
        ...Object.entries(answers).map(([key, answer]) => {
            const label =
                config.nodes.find((node) => node.id === key)?.content ?? key
            return (
                label +
                "\n" +
                (typeof answer === "string"
                    ? answer
                    : Object.values(answer).join("\n"))
            )
        }),
        ...Object.entries(utm).map(([key, value]) => key + " = " + value),
    ].join("\n\n")
    const sends = {
        telegram: () => sendTelegram(text),
        email: () =>
            sendEmail(
                {
                    to:
                        process.env.ENQUIRY_NOTIFICATION_EMAIL ||
                        process.env.ENQUIRY_TO,
                    subject,
                    text,
                    replyTo: enquiry.email,
                },
                id + "/owner",
            ),
        confirmation: () =>
            sendEmail(confirmation(enquiry), id + "/confirmation"),
    }
    await Promise.all(
        Object.entries(sends).map(async ([channel, send]) => {
            const result = await send().catch(() => ({
                status: "failed" as const,
            }))
            const update = {
                [channel + "_status"]: result.status,
                [channel + "_message_id"]: "id" in result ? result.id : null,
            }
            try {
                const { error } = await db
                    .from("enquiries")
                    .update(update)
                    .eq("id", id)
                if (error) throw new Error()
            } catch {
                console.error("Notification status update failed", channel, id)
            }
        }),
    )
}
