import { motion } from "motion/react"
import Paragraph from "@/components/Paragraph"
import {
    bubble,
    tail,
    morph,
    instant,
} from "@/animations/Conversation_Variants"

type Props = {
    variant: "business" | "visitor"
    text: string
    sharedId?: string
    reduced: boolean
}

export default function Speech_Bubble({
    variant,
    text,
    sharedId,
    reduced,
}: Props) {
    return (
        <motion.div
            className={`speech_bubble bubble_${variant}${sharedId ? " bubble_shared" : ""}`}
            layoutId={sharedId}
            style={{ borderRadius: 20 }}
            initial={reduced || sharedId ? false : "hidden"}
            animate="visible"
            variants={bubble}
            transition={reduced ? instant : morph}
        >
            <Paragraph text={text} entrance={false} />
            <motion.span
                aria-hidden
                className="bubble_tail"
                variants={tail}
                initial={reduced ? false : "hidden"}
                animate="visible"
            />
        </motion.div>
    )
}
