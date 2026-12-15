import { AnimatePresence, motion } from "motion/react"
import { answers, bubble } from "@/animations/Conversation_Variants"
import Button from "@/components/Button"
import type { ConversationNode, Answer } from "@/types/conversation"
import Conversation_Input from "./Conversation_Input"

export function optionId(nodeId: string, option: string) {
    return JSON.stringify([nodeId, option])
}

type Props = {
    node: ConversationNode
    answered: boolean
    reduced: boolean
    saving: boolean
    error: string
    select: (answer: Answer, trap?: string) => void
}

export default function Conversation_Options({
    node,
    answered,
    reduced,
    saving,
    error,
    select,
}: Props) {
    if (node.type === "confirmation" || node.type === "message") return null
    return (
        <AnimatePresence mode="popLayout">
            {!answered && (
                <motion.div
                    key="controls"
                    className="conversation_options"
                    variants={answers}
                    initial={reduced ? false : "hidden"}
                    animate="visible"
                    exit={reduced ? undefined : "exit"}
                >
                    {node.type === "choice" ? (
                        node.options.map((option) => (
                            <Button
                                key={option}
                                variant="choice"
                                variants={reduced ? undefined : bubble}
                                layoutId={optionId(node.id, option)}
                                onClick={() => select(option)}
                            >
                                {option}
                            </Button>
                        ))
                    ) : (
                        <Conversation_Input
                            node={node}
                            saving={saving}
                            error={error}
                            select={select}
                        />
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    )
}
