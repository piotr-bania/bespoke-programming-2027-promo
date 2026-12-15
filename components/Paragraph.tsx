"use client"

import { motion as m } from "motion/react"
import type { ReactNode } from "react"
import { paragraph_variant } from "@/animations/Text_Variants"

type ParagraphProps = {
    entrance?: boolean
    className?: string
    text?: ReactNode
}

const Paragraph = ({ className, text, entrance = true }: ParagraphProps) => {
    return (
        <div className={className}>
            <m.p
                initial={entrance ? "hidden" : false}
                animate="visible"
                variants={paragraph_variant}
                className={className}
            >
                {text}
            </m.p>
        </div>
    )
}

export default Paragraph
