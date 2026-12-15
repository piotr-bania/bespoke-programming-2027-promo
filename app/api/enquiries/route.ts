import { createHmac } from "node:crypto"
import { isIP } from "node:net"
import { createClient } from "@supabase/supabase-js"
import { after } from "next/server"
import { validate } from "./validation"
import { notify } from "./notifications"

const reject = (status: number) => Response.json({ saved: false }, { status })

async function readBody(request: Request) {
    const reader = request.body?.getReader()
    if (!reader) return
    const decoder = new TextDecoder()
    let size = 0
    let body = ""
    while (true) {
        const { value, done } = await reader.read()
        if (done) break
        size += value.length
        if (size > 32768) {
            await reader.cancel()
            return
        }
        body += decoder.decode(value, { stream: true })
    }
    return JSON.parse(body + decoder.decode())
}

export async function POST(request: Request) {
    if (
        request.headers.get("content-type")?.split(";")[0] !==
        "application/json"
    )
        return reject(415)
    if (request.headers.get("sec-fetch-site") === "cross-site")
        return reject(403)
    const origin = request.headers.get("origin")
    if (
        origin &&
        origin !== (process.env.ENQUIRY_ORIGIN || new URL(request.url).origin)
    )
        return reject(403)
    const payload = await readBody(request).catch(() => null)
    const enquiry = validate(payload)
    if (!enquiry) return reject(400)

    const {
        SUPABASE_URL: url,
        SUPABASE_SERVICE_ROLE_KEY: key,
        ENQUIRY_IP_HEADER: header,
    } = process.env
    if (!url || !key) return reject(503)
    const ip = header ? request.headers.get(header)?.trim() : null
    const hash = (value: string) =>
        createHmac("sha256", key).update(value).digest("hex")
    try {
        const db = createClient(url, key, {
            auth: { persistSession: false, autoRefreshToken: false },
        })
        const { data, error } = await db.rpc("save_enquiry", {
            p_id: enquiry.id,
            p_campaign: enquiry.campaign,
            p_answers: enquiry.answers,
            p_utm: enquiry.utm,
            p_email_key: hash(enquiry.email.toLowerCase()),
            p_source_key: ip && isIP(ip) ? hash(ip) : "shared",
        })
        if (error) return reject(503)
        if (data === "limited") return reject(429)
        if (data === "conflict") return reject(409)
        if (data === "saved") after(() => notify(db, enquiry))
        else if (data !== "duplicate") return reject(503)
        return Response.json({ saved: true })
    } catch {
        return reject(503)
    }
}
