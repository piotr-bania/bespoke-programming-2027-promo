"use client"

import Script from "next/script"
import { useEffect, useState, useSyncExternalStore } from "react"

const measurementId = "G-JH1ZN3CD7V"
const preference = "promo_analytics"
type Choice = "allow" | "decline"
let enabled = false

declare global {
    interface Window {
        dataLayer?: unknown[]
    }
}

function tag(...args: unknown[]): void
function tag() {
    // gtag consumes the arguments object for each queued command.
    const queue = (window.dataLayer ??= [])
    // eslint-disable-next-line prefer-rest-params -- Google requires an Arguments object.
    queue.push(arguments)
}

function enableAnalytics() {
    if (enabled) return
    Object.assign(window, { [`ga-disable-${measurementId}`]: false })
    enabled = true
    tag("js", new Date())
    tag("config", measurementId, {
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
    })
}

export function trackConversation(
    event: "conversation_started" | "conversation_step" | "generate_lead",
    campaign: string,
    step?: string,
) {
    if (!enabled) return
    tag("event", event, {
        send_to: measurementId,
        campaign_slug: campaign,
        ...(step && { step_id: step }),
    })
}

function readPreference() {
    if (window.location.hostname !== "promo.bespokeprogramming.net") return null
    try {
        const saved = localStorage.getItem(preference)
        if (saved === "allow" || saved === "decline") return saved
    } catch {
        // The visitor can still choose for this page.
    }
    return "ask"
}

function subscribe(update: () => void) {
    window.addEventListener("storage", update)
    return () => window.removeEventListener("storage", update)
}

export default function Analytics() {
    const saved = useSyncExternalStore(subscribe, readPreference, () => null)
    const [fallback, setFallback] = useState<Choice>()
    const choice = fallback ?? saved
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (choice === "allow") enableAnalytics()
        else if (enabled) {
            enabled = false
            Object.assign(window, { [`ga-disable-${measurementId}`]: true })
        }
    }, [choice])

    function choose(value: Choice) {
        try {
            localStorage.setItem(preference, value)
        } catch {
            setFallback(value)
        }
        window.dispatchEvent(new Event("storage"))
        setOpen(false)
    }

    return (
        <>
            {choice === "allow" && (
                <Script
                    src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
                />
            )}
            {open || choice === "ask" ? (
                <aside
                    aria-label="Analytics preferences"
                    className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl flex-wrap items-center justify-center gap-3 rounded-lg border border-white/20 bg-[#100b19] p-4 text-center text-sm text-white"
                >
                    <p className="paragraph_small">
                        May we use Google Analytics cookies to understand how
                        visitors use this site?
                    </p>
                    <button
                        className="button button_choice"
                        onClick={() => choose("allow")}
                    >
                        Allow
                    </button>
                    <button
                        className="button button_choice"
                        onClick={() => choose("decline")}
                    >
                        Decline
                    </button>
                </aside>
            ) : (
                choice && (
                    <button
                        className="fixed bottom-1 right-2 cursor-pointer text-xs text-white/70"
                        onClick={() => setOpen(true)}
                    >
                        Cookie settings
                    </button>
                )
            )}
        </>
    )
}
