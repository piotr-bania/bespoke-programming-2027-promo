import type { Variants } from "motion/react"

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1]

export const button_variant: Variants = {
    hidden: {
        opacity: 0,
        y: 4,
        scale: 0.985,
    },

    visible: {
        opacity: 1,
        y: 0,
        scale: 1,

        transition: {
            duration: 0.4,
            ease,
            delay: 0.12,
        },
    },
}
