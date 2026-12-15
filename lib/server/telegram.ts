import "server-only"

export async function sendTelegram(text: string) {
    const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env
    if (!token || !chat) return { status: "unconfigured" } as const
    // Split unusually long messages without cutting surrogate pairs.
    const parts = Array.from(text)
    let firstId: string | undefined
    for (let offset = 0; offset < parts.length; offset += 4000) {
        const response = await fetch(
            `https://api.telegram.org/bot${token}/sendMessage`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    chat_id: chat,
                    text: parts.slice(offset, offset + 4000).join(""),
                    link_preview_options: { is_disabled: true },
                }),
                signal: AbortSignal.timeout(8000),
            },
        )
        if (!response.ok) return { status: "failed" } as const
        const result = await response.json()
        if (result.ok !== true || !result.result?.message_id)
            return { status: "failed" } as const
        firstId ??= String(result.result.message_id)
    }
    return { status: "accepted", id: firstId } as const
}
