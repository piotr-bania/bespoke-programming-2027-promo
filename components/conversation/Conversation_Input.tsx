import Button from "@/components/Button"
import type { Answer, ConversationNode } from "@/types/conversation"

type Props = {
    node: Extract<ConversationNode, { type: "contact" | "text" }>
    saving: boolean
    error: string
    select: (value: Answer, trap?: string) => void
}

export default function Conversation_Input({
    node,
    saving,
    error,
    select,
}: Props) {
    return (
        <form
            className="conversation_form"
            onSubmit={(event) => {
                event.preventDefault()
                const data = new FormData(event.currentTarget)
                const field = (name: string) =>
                    String(data.get(name) ?? "").trim()
                if (node.type === "contact") {
                    select(
                        { name: field("name"), email: field("email") },
                        field("extra_field"),
                    )
                } else {
                    const website = field("website")
                    select({
                        details: field("details"),
                        ...(website ? { website } : {}),
                    })
                }
            }}
        >
            {node.type === "contact" ? (
                <>
                    <label>
                        Name
                        <input
                            name="name"
                            autoComplete="name"
                            required
                            pattern=".*\S.*"
                            maxLength={100}
                            readOnly={saving}
                        />
                    </label>
                    <label>
                        Email address
                        <input
                            name="email"
                            type="email"
                            autoComplete="email"
                            required
                            maxLength={254}
                            readOnly={saving}
                        />
                    </label>
                    <input
                        className="conversation_trap"
                        name="extra_field"
                        hidden
                        aria-hidden="true"
                        tabIndex={-1}
                        autoComplete="off"
                    />
                </>
            ) : (
                <>
                    <label>
                        Details
                        <textarea
                            name="details"
                            required
                            rows={4}
                            maxLength={3000}
                            onChange={(event) =>
                                event.target.setCustomValidity(
                                    event.target.value.trim()
                                        ? ""
                                        : "Please add a few details.",
                                )
                            }
                        />
                    </label>
                    {node.website && (
                        <label>
                            Website (optional)
                            <input
                                name="website"
                                type="url"
                                placeholder="https://example.com"
                                pattern="https?://.+"
                                autoComplete="url"
                                maxLength={500}
                            />
                        </label>
                    )}
                </>
            )}
            {error && (
                <p role="alert" className="accent paragraph_tiny">
                    {error}
                </p>
            )}
            <Button type="submit" disabled={saving}>
                {saving
                    ? "Sending…"
                    : node.type === "contact"
                      ? "Send enquiry"
                      : "Continue"}
            </Button>
        </form>
    )
}
