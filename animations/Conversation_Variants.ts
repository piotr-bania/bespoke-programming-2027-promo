import type { Transition, Variants } from "motion/react"

const ease = [0.22, 1, 0.36, 1] as const
export const morph: Transition = { duration: 0.48, ease }
export const fade = { duration: 0.16 }
export const bubble: Variants = {
    hidden: { opacity: 0, y: 6 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.32, ease } },
}
export const tail: Variants = {
    hidden: { scale: 0 },
    visible: { scale: 1, transition: { duration: 0.2, delay: 0.32, ease } },
}
export const answers: Variants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            delay: 0.32,
            delayChildren: 0.32,
            staggerChildren: 0.055,
        },
    },
    exit: { opacity: 0, transition: fade },
}
export const instant = { duration: 0 }
export const advanceDelay = 500
