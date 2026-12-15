export type Answer =
    | string
    | { details: string; website?: string }
    | { name: string; email: string }
export type Answers = Record<string, Answer>

type Step = {
    next: string
    branches?: { when: string; equals: string; next: string }[]
}

export type ConversationNode = { id: string; content: string } & (
    | (Step &
          (
              | { type: "message" }
              | { type: "choice"; options: string[] }
              | { type: "text"; website?: boolean }
              | { type: "contact" }
          ))
    | { type: "confirmation" }
)

export type Campaign = {
    id: string
    trigger: string
    reassurance: string
    notifications: {
        subject: string
        confirmationSubject: string
        confirmationMessage: string
        replyTo: string
        brand: string
        signature: string
    }
    nodes: ConversationNode[]
}

export function nextNode(
    campaign: Campaign,
    node: ConversationNode,
    answers: Answers,
) {
    if (node.type === "confirmation") return
    const branch = node.branches?.find(
        (rule) => answers[rule.when] === rule.equals,
    )
    return campaign.nodes.find(
        (item) => item.id === (branch?.next ?? node.next),
    )
}

export type Turn = { node: ConversationNode; answer?: Answer }
