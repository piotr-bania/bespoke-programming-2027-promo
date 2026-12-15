import { rescue } from "@/config/campaigns/rescue"

import Headings from "@/components/Headings"
import Paragraph from "@/components/Paragraph"
import Conversation_Engine from "@/components/conversation/Conversation_Engine"

export default function Rescue_Page() {
    return (
        <Conversation_Engine
            campaign={rescue}
            headline={
                <>
                    The jobs other developers{" "}
                    <span className="gradient_indigo_text">walk away from</span>
                    .
                </>
            }
        >
            <Paragraph text="Your developer disappeared? Your website stopped working? Your software never got finished?" />
            <Headings h6="I fix what others leave behind." />
        </Conversation_Engine>
    )
}
