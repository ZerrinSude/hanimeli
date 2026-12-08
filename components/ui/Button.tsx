"use client";

import type { ButtonHTMLAttributes, MouseEventHandler, ReactNode } from "react";
import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "ghost" | "inverse" | "icon";
type ButtonSize = "sm" | "md" | "lg";

type CommonProps = {
    children: ReactNode;
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
    ariaLabel?: string;
};

type LinkButtonProps = CommonProps & {
    href: string;
    target?: string;
    rel?: string;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
};

type ActionButtonProps = CommonProps &
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className" | "type"> & {
        href?: never;
        type?: "button" | "submit" | "reset";
    };

type Props = LinkButtonProps | ActionButtonProps;

const variants: Record<ButtonVariant, string> = {
    primary:
        "border border-[#AD477A] bg-[#AD477A] text-white hover:border-[#923563] hover:bg-[#923563] focus-visible:ring-[#AD477A]/40",
    secondary:
        "border border-[#AD477A] bg-white text-[#AD477A] hover:bg-[#FFF5F8] focus-visible:ring-[#AD477A]/40",
    ghost:
        "border border-transparent bg-transparent text-[#AD477A] hover:bg-[#FFF0F5] focus-visible:ring-[#AD477A]/40",
    inverse:
        "border border-white/75 bg-transparent text-white hover:border-white hover:bg-white/15 focus-visible:ring-white/50",
    icon:
        "border border-[#F0D3DF] bg-white text-[#37243B] hover:border-[#AD477A] hover:bg-[#FFF5F8] focus-visible:ring-[#AD477A]/40",
};

const sizes: Record<ButtonSize, string> = {
    sm: "h-10 px-4 text-sm",
    md: "h-[50px] px-7 text-sm",
    lg: "h-14 px-8 text-base",
};
export default function Button(props: Props) {
    const {
        children,
        variant = "primary",
        size = "md",
        className = "",
        ariaLabel,
    } = props;

    const classes = [
        "group inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold",
        "transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4",
        "disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        variant === "icon" ? "h-12 w-12 p-0" : sizes[size],
        className,
    ].join(" ");

    if ("href" in props && typeof props.href === "string") {
        return (
            <Link
                href={props.href}
                target={props.target}
                rel={props.rel}
                onClick={props.onClick}
                className={classes}
                aria-label={ariaLabel}
            >
                {children}
            </Link>
        );
    }

    const { type = "button", ...rest } = props as ActionButtonProps;
    const {
        children: _children,
        variant: _variant,
        size: _size,
        className: _className,
        ariaLabel: _ariaLabel,
        ...buttonProps
    } = rest;

    return (
        <button
            {...buttonProps}
            type={type}
            className={classes}
            aria-label={ariaLabel}
        >
            {children}
        </button>
    );
}
