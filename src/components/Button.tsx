import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

const base =
  "inline-flex items-center justify-center gap-2 font-[var(--font-body)] text-sm font-medium leading-none px-[16px] py-[10px] rounded-[var(--radius-sm)] border-none cursor-pointer transition-all whitespace-nowrap no-underline hover:no-underline";

function focusStyles() {
  return { outline: "none", boxShadow: "var(--focus-ring)" };
}

type BtnBase = {
  variant?: "primary" | "secondary";
  size?: "default" | "lg";
};

type LinkBtnProps = BtnBase &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };
type ButtonBtnProps = BtnBase &
  ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({
  variant = "primary",
  size = "default",
  className = "",
  children,
  ...props
}: LinkBtnProps | ButtonBtnProps) {
  const v = {
    primary: `bg-[var(--accent)] text-[var(--accent-on)] hover:bg-[var(--accent-hover)] active:bg-[var(--accent-active)]`,
    secondary: `bg-transparent text-[var(--fg)] border border-[var(--border)] hover:bg-[var(--surface)]`,
  }[variant];

  const s = size === "lg"
    ? "text-base px-[24px] py-[12px] rounded-[var(--radius-md)]"
    : "";

  const cls = `${base} ${v} ${s} ${className}`;

  if ("href" in props) {
    const { href, ...rest } = props as LinkBtnProps;
    return (
      <a href={href} className={cls} {...rest}>
        {children}
      </a>
    );
  }

  const { ...rest } = props as ButtonBtnProps;
  return (
    <button className={cls} {...rest}>
      {children}
    </button>
  );
}
