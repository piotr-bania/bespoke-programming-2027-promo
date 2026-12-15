import { database } from "@/lib/server/database"
import { verifyEvent } from "@/lib/server/resend"

export async function POST(request: Request) {
    const secret = process.env.RESEND_WEBHOOK_SECRET
    if (!secret || !process.env.RESEND_API_KEY)
        return new Response(null, { status: 503 })
    let event
    try {
        event = verifyEvent(await request.text(), request.headers, secret)
    } catch {
        return new Response(null, { status: 400 })
    }
    if (!("email_id" in event.data)) return new Response(null, { status: 204 })
    const status = event.type.split(".")[1]
    if (
        ![
            "delivered",
            "bounced",
            "failed",
            "complained",
            "suppressed",
        ].includes(status)
    )
        return new Response(null, { status: 204 })
    try {
        const server = database()
        if (!server) return new Response(null, { status: 503 })
        for (const channel of ["email", "confirmation"]) {
            const field = channel + "_status"
            // A delayed delivery event must never overwrite a bounce or complaint.
            const prior =
                status === "delivered"
                    ? ["accepted"]
                    : ["accepted", "delivered"]
            const { error } = await server.db
                .from("enquiries")
                .update({ [field]: status })
                .eq(channel + "_message_id", event.data.email_id)
                .in(field, prior)
            if (error) return new Response(null, { status: 503 })
        }
        return new Response(null, { status: 204 })
    } catch {
        return new Response(null, { status: 503 })
    }
}
