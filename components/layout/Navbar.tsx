"use client"

import { motion } from "motion/react"
import { logo_variant } from "@/animations/Logo_Variants"

import Image from "next/image"
import Headings from "@/components/Headings"

export default function Navbar() {
    return (
        <nav className="self-start">
            <section>
                <motion.div
                    className="col-span-full flex items-center gap-0"
                    initial="hidden"
                    animate="visible"
                    variants={logo_variant}
                >
                    <Image
                        src="/svg/logo.svg"
                        alt=""
                        width={64}
                        height={64}
                        className="size-10 md:size-12 lg:size-14 object-contain object-left"
                    />
                    <Headings
                        h6={
                            <>
                                Bespoke <br /> Programming
                            </>
                        }
                        className="uppercase paragraph"
                    />
                </motion.div>
            </section>
        </nav>
    )
}
