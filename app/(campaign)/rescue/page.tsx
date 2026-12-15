import { rescue, rescueContent as copy } from "@/config/campaigns/rescue"

import Headings from "@/components/Headings"
import Paragraph from "@/components/Paragraph"
import Conversation_Engine from "@/components/conversation/Conversation_Engine"

export default function Rescue_Page() {
    return (
        <Conversation_Engine
            campaign={rescue}
            headline={
                <>
                    {copy.headline}{" "}
                    <span className="gradient_indigo_text">
                        {copy.highlight}
                    </span>
                    .
                </>
            }
        >
            <Paragraph text={copy.introduction} />
            <Headings h6={copy.promise} />
        </Conversation_Engine>
    )
}
