"use client"

import { useEffect, useRef, type ReactNode } from "react"
import {
    AnimatePresence,
    LayoutGroup,
    MotionConfig,
    motion,
    useReducedMotion,
} from "motion/react"
import { PiArrowRightDuotone } from "react-icons/pi"
import {
    answers,
    fade,
    instant,
    morph,
    advanceDelay,
} from "@/animations/Conversation_Variants"
import type { Campaign, Answer } from "@/types/conversation"
import Button from "@/components/Button"
import Headings from "@/components/Headings"
import Paragraph from "@/components/Paragraph"
import Conversation_Options, { optionId } from "./Conversation_Options"
import Speech_Bubble from "./Speech_Bubble"
import { useConversation } from "./useConversation"

function answerText(value: Answer) {
    if (typeof value === "string") return value
    return "name" in value
        ? value.name + "\n" + value.email
        : [value.details, value.website].filter(Boolean).join("\n")
}

export default function Conversation_Engine({
    campaign,
    headline,
    children,
}: {
    campaign: Campaign
    headline: ReactNode
    children: ReactNode
}) {
    const reduced = !!useReducedMotion()
    const {
        turns,
        current,
        saving,
        error,
        start,
        restart,
        select,
        transitioning,
    } = useConversation(campaign, reduced)
    const active = !!current
    const latest = useRef<HTMLDivElement>(null)
    const root = useRef<HTMLElement>(null)
    const transition = reduced ? instant : morph
    const currentId = current?.node.id

    function submit(answer: Answer, trap?: string) {
        // Keep the browser from clamping scroll while the last controls collapse.
        const section = root.current
        if (section)
            section.style.minHeight =
                Math.max(
                    0,
                    window.innerHeight - section.getBoundingClientRect().top,
                ) + "px"
        return select(answer, trap)
    }

    useEffect(() => {
        if (!currentId) return
        const target = latest.current
        target?.focus({ preventScroll: true })
        const reveal = () =>
            target?.scrollIntoView({
                block: "nearest",
                behavior: reduced ? "instant" : "smooth",
            })
        const timer = setTimeout(reveal, reduced ? 0 : advanceDelay)
        const viewport = window.visualViewport
        function resize() {
            const focused = document.activeElement
            if (focused && target?.contains(focused) && focused !== target) {
                focused.scrollIntoView({ block: "center", behavior: "instant" })
            }
        }
        viewport?.addEventListener("resize", resize)
        return () => {
            clearTimeout(timer)
            viewport?.removeEventListener("resize", resize)
        }
    }, [currentId, reduced])

    return (
        <MotionConfig reducedMotion="user">
            <LayoutGroup id={campaign.id}>
                <section
                    ref={root}
                    className={active ? "conversation_active" : undefined}
                >
                    <div className="col-span-full min-w-0 flex flex-col space-y-6 items-center justify-center text-center">
                        <motion.div
                            layout
                            transition={transition}
                            className="max-w-screen-xl"
                        >
                            {active ? (
                                <Headings
                                    h4={headline}
                                    entrance={false}
                                    className="uppercase"
                                />
                            ) : (
                                <Headings
                                    h1={headline}
                                    className="max-w-screen-xl"
                                />
                            )}
                        </motion.div>
                        <div
                            className={
                                active
                                    ? "conversation_content"
                                    : "max-w-screen-lg"
                            }
                        >
                            <motion.div
                                layout="position"
                                transition={transition}
                                className="flex flex-col gap-2 items-center justify-center mb-9"
                            >
                                {children}
                            </motion.div>
                            <AnimatePresence mode="popLayout">
                                {!active && (
                                    <motion.div
                                        key="intro"
                                        className="flex flex-col gap-2 items-center justify-center"
                                        exit={{
                                            opacity: 0,
                                            transition: reduced
                                                ? instant
                                                : fade,
                                        }}
                                    >
                                        <Button
                                            entrance={!reduced}
                                            layoutId="conversation_trigger"
                                            onClick={start}
                                            icon={<PiArrowRightDuotone />}
                                        >
                                            {campaign.trigger}
                                        </Button>
                                        <Paragraph
                                            text={campaign.reassurance}
                                            className="paragraph_tiny"
                                        />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            {active && (
                                <div className="conversation_thread">
                                    {turns.map(({ node, answer }, index) => {
                                        const last = index === turns.length - 1
                                        return (
                                            <div
                                                className="conversation_turn"
                                                key={node.id}
                                                ref={last ? latest : null}
                                                tabIndex={last ? -1 : undefined}
                                                role="group"
                                                aria-label={node.content}
                                            >
                                                <Speech_Bubble
                                                    variant="business"
                                                    text={node.content}
                                                    reduced={reduced}
                                                    sharedId={
                                                        index === 0
                                                            ? "conversation_trigger"
                                                            : undefined
                                                    }
                                                />
                                                <Conversation_Options
                                                    node={node}
                                                    answered={
                                                        answer !== undefined
                                                    }
                                                    saving={saving}
                                                    error={error}
                                                    reduced={reduced}
                                                    select={submit}
                                                />
                                                {answer !== undefined && (
                                                    <Speech_Bubble
                                                        variant="visitor"
                                                        reduced={reduced}
                                                        text={answerText(
                                                            answer,
                                                        )}
                                                        sharedId={
                                                            typeof answer ===
                                                            "string"
                                                                ? optionId(
                                                                      node.id,
                                                                      answer,
                                                                  )
                                                                : undefined
                                                        }
                                                    />
                                                )}
                                            </div>
                                        )
                                    })}
                                    <Button
                                        variant="ghost"
                                        layout="position"
                                        variants={reduced ? undefined : answers}
                                        initial={reduced ? false : "hidden"}
                                        animate={
                                            transitioning ? "hidden" : "visible"
                                        }
                                        transition={transition}
                                        disabled={saving || transitioning}
                                        onClick={() => {
                                            if (root.current)
                                                root.current.style.minHeight =
                                                    ""
                                            restart()
                                            requestAnimationFrame(() =>
                                                root.current
                                                    ?.querySelector("button")
                                                    ?.focus(),
                                            )
                                        }}
                                    >
                                        Start over
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            </LayoutGroup>
        </MotionConfig>
    )
}
