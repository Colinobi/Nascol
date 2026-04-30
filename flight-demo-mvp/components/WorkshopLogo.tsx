// Workshop lockup. `variant` follows the background it sits on:
//   "light" = light background → dark-text logo
//   "dark"  = dark background  → light-text logo
import Image from "next/image";

type WorkshopLogoProps = {
  variant?: "light" | "dark";
  className?: string;
  priority?: boolean;
};

export default function WorkshopLogo({
  variant = "light",
  className = "h-8 w-auto",
  priority = false,
}: WorkshopLogoProps) {
  const src =
    variant === "dark"
      ? "/workshop_logo_white_new.png"
      : "/workshop_logo_black_new.png";

  return (
    <Image
      src={src}
      alt="Break the Paywall — Powered by Erasmus AI Society"
      width={800}
      height={200}
      priority={priority}
      className={className}
    />
  );
}
