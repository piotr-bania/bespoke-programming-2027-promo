"use client"

import type { ReactNode } from "react"
import { motion as m } from "motion/react"
import { headingVariantsByLevel } from "@/animations/Text_Variants"

type HeadingLevel = keyof typeof headingVariantsByLevel

type HeadingsProps = {
    entrance?: boolean
    className?: string
    [key: string]: ReactNode
}

const Headings = ({ className, entrance = true, ...rest }: HeadingsProps) => {
    return (
        <div className={className}>
            {Object.entries(rest).map(([key, text]) => {
                if (!text) return null

                const level = key.toLowerCase().replace("text", "")
                const headingLevel = Object.hasOwn(
                    headingVariantsByLevel,
                    level,
                )
                    ? (level as HeadingLevel)
                    : undefined
                const Tag = headingLevel ? m[headingLevel] : m.h2
                const variant =
                    headingLevel && headingVariantsByLevel[headingLevel]

                return (
                    <Tag
                        key={level}
                        initial={entrance ? "hidden" : false}
                        animate="visible"
                        variants={variant}
                        className={className}
                    >
                        {text}
                    </Tag>
                )
            })}
        </div>
    )
}

export default Headings
