import { useEffect, useRef, useState } from "react"
import {
    nextNode,
    type Campaign,
    type Answer,
    type Answers,
    type Turn,
} from "@/types/conversation"
import { advanceDelay } from "@/animations/Conversation_Variants"
import { trackConversation } from "@/components/Analytics"

export function useConversation(campaign: Campaign, reduced: boolean) {
    const [turns, setTurns] = useState<Turn[]>([])
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const locked = useRef(false)
    const key = useRef("")
    const answers = useRef<Answers>({})
    const current = turns.at(-1)
    const transitioning =
        current?.answer !== undefined || current?.node.type === "message"

    useEffect(() => {
        if (!current || !transitioning) return
        const next = nextNode(campaign, current.node, answers.current)
        if (
            !next ||
            turns.some((turn) => turn.node.id === next.id) ||
            (next.type === "confirmation" &&
                !turns.some(
                    (turn) => turn.node.type === "contact" && turn.answer,
                ))
        ) {
            locked.current = false
            return
        }
        const timer = setTimeout(
            () => {
                locked.current = false
                setTurns((previous) => [...previous, { node: next }])
            },
            reduced ? 0 : advanceDelay,
        )
        return () => clearTimeout(timer)
    }, [campaign, current, transitioning, reduced, turns])

    function start() {
        key.current = crypto.randomUUID()
        setTurns([{ node: campaign.nodes[0] }])
        trackConversation("conversation_started", campaign.id)
    }
    function restart() {
        if (locked.current) return
        answers.current = {}
        setError("")
        setTurns([])
    }

    async function select(answer: Answer, trap = "") {
        if (!current || locked.current || transitioning) return
        locked.current = true
        const node = current.node
        const updated = { ...answers.current, [node.id]: answer }
        if (node.type === "contact") {
            setSaving(true)
            setError("")
            try {
                const query = new URLSearchParams(window.location.search)
                const utm = Object.fromEntries(
                    Array.from(query)
                        .filter(([name]) => /^utm_[a-z_]{1,40}$/.test(name))
                        .slice(0, 12)
                        .map(([name, value]) => [name, value.slice(0, 200)]),
                )
                const response = await fetch("/api/enquiries", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        id: key.current,
                        campaign: campaign.id,
                        answers: updated,
                        utm,
                        trap,
                    }),
                    signal: AbortSignal.timeout(15000),
                })
                const result = await response.json()
                if (!response.ok || result.saved !== true) {
                    const message =
                        response.status === 429
                            ? "Too many attempts. Please try again later."
                            : response.status === 400
                              ? "Please check your details and try again."
                              : response.status === 409
                                ? "An earlier request used different details. Please restart to send a new enquiry."
                                : ""
                    setError(
                        result.diagnostic ||
                            message ||
                            "We couldn’t confirm your enquiry. Please try again.",
                    )
                    locked.current = false
                    return
                }
            } catch {
                setError("We couldn’t confirm your enquiry. Please try again.")
                locked.current = false
                return
            } finally {
                setSaving(false)
            }
        }
        answers.current = updated
        setTurns((previous) => [...previous.slice(0, -1), { node, answer }])
        trackConversation("conversation_step", campaign.id, node.id)
        if (node.type === "contact")
            trackConversation("generate_lead", campaign.id)
    }
    return {
        turns,
        current,
        saving,
        error,
        start,
        restart,
        select,
        transitioning,
    }
}
