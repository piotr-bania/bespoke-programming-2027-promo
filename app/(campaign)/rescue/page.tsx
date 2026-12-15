import { PiArrowRightDuotone } from "react-icons/pi"

import Button from "@/components/Button"
import Headings from "@/components/Headings"
import Paragraph from "@/components/Paragraph"

export default function Rescue_Page() {
    return (
        <section>
            <div className="col-span-full flex flex-col space-y-6 items-center justify-center text-center">
                {/* Heading */}
                <Headings
                    h1={
                        <>
                            The jobs other developers{" "}
                            <span className="gradient_indigo_text">
                                walk away from
                            </span>
                            .
                        </>
                    }
                    className="max-w-screen-xl"
                />

                <div className="max-w-screen-lg">
                    {/* Paragraph */}
                    <div className="flex flex-col gap-2 items-center justify-center mb-9">
                        <Paragraph text="Your developer disappeared? Your website stopped working? Your software never got finished?" />
                        <Headings h6="I fix what others leave behind." />
                    </div>

                    {/* Call to Action */}
                    <div className="flex flex-col gap-2 items-center justify-center">
                        <Button entrance icon={<PiArrowRightDuotone />}>
                            Tell me what happened
                        </Button>

                        {/* Disclaimer */}
                        <Paragraph
                            text="Free consultation. No obligation."
                            className="paragraph_tiny"
                        />
                    </div>
                </div>
            </div>
        </section>
    )
}
