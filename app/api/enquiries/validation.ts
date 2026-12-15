import { z } from "zod"
import { campaigns } from "@/config/campaigns"
import { nextNode, type Answers, type Campaign } from "@/types/conversation"

const schema = z.strictObject({
    id: z.uuidv4(),
    campaign: z.string(),
    trap: z.literal(""),
    utm: z
        .record(z.string().regex(/^utm_[a-z_]{1,40}$/), z.string().max(200))
        .refine((tags) => Object.keys(tags).length <= 12),
    answers: z.record(z.string(), z.unknown()),
})
const details = z.strictObject({
    details: z.string().trim().min(1).max(3000),
    website: z
        .string()
        .max(500)
        .pipe(z.url({ protocol: /^https?$/ }))
        .optional(),
})
const contact = z.strictObject({
    name: z
        .string()
        .trim()
        .min(1)
        .max(100)
        .regex(/^[^\r\n]+$/),
    email: z.string().trim().max(254).pipe(z.email()),
})

export function validate(value: unknown) {
    const parsed = schema.safeParse(value)
    if (!parsed.success) return
    const data = parsed.data
    const campaign = campaigns.find((item) => item.id === data.campaign)
    if (!campaign) return
    const answers: Answers = {}
    let email = ""
    let node: Campaign["nodes"][number] | undefined = campaign.nodes[0]
    const visited = new Set<string>()
    while (node && !visited.has(node.id)) {
        visited.add(node.id)
        const raw = data.answers[node.id]
        switch (node.type) {
            case "choice":
                if (typeof raw !== "string" || !node.options.includes(raw))
                    return
                answers[node.id] = raw
                break
            case "text": {
                const result = details.safeParse(raw)
                if (!result.success || (!node.website && result.data.website))
                    return
                answers[node.id] = result.data
                break
            }
            case "contact": {
                const result = contact.safeParse(raw)
                if (!result.success) return
                answers[node.id] = result.data
                email = result.data.email
                break
            }
            case "confirmation":
                if (
                    !email ||
                    Object.keys(answers).length !==
                        Object.keys(data.answers).length
                )
                    return
                return { ...data, answers, email, config: campaign }
        }
        node = nextNode(campaign, node, answers)
    }
}
export type Enquiry = NonNullable<ReturnType<typeof validate>>
