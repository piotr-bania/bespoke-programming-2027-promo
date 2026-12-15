"use client"

import { motion as m } from "motion/react"
import type { HTMLMotionProps } from "motion/react"
import type { ReactElement, ReactNode } from "react"
import { button_variant } from "@/animations/Button_Variants"

type ButtonVariant = "primary" | "choice" | "ghost"

type ButtonProps = Omit<HTMLMotionProps<"button">, "children"> & {
    children?: ReactNode
    variant?: ButtonVariant
    icon?: ReactElement
    full_width?: boolean
    entrance?: boolean
}

const Button = ({
    children,
    icon,
    className,
    variant = "primary",
    full_width = false,
    entrance = false,
    disabled,
    type = "button",
    style,
    whileTap,
    ...rest
}: ButtonProps) => {
    const classes = [
        "button",
        `button_${variant}`,
        full_width && "button_full",
        className,
    ]
        .filter(Boolean)
        .join(" ")

    return (
        <m.button
            {...(entrance && {
                initial: "hidden",
                animate: "visible",
                variants: button_variant,
            })}
            transition={{
                layout: {
                    type: "spring",
                    stiffness: 260,
                    damping: 30,
                    mass: 0.8,
                },
            }}
            {...rest}
            type={type}
            disabled={disabled}
            className={classes}
            style={{
                borderRadius: 4,
                ...style,
            }}
            whileTap={disabled ? undefined : (whileTap ?? { scale: 0.97 })}
        >
            {icon && typeof children === "string" ? (
                <span className="button_label">{children}</span>
            ) : (
                children
            )}
            {icon && (
                <span aria-hidden="true" className="ml-2 shrink-0">
                    {icon}
                </span>
            )}
        </m.button>
    )
}

export default Button
