import type { Variants } from "motion/react"

export const logo_variant: Variants = {
    hidden: { opacity: 0, y: -4 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.52,
            ease: [0.22, 1, 0.36, 1],
        },
    },
}
