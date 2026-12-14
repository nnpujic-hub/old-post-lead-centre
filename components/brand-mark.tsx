import Image from "next/image";

export function BrandMark({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  const onDark = tone === "dark";
  return (
    <Image
      src={onDark ? "/opl-logo-dark-bg.png" : "/opl-logo.png"}
      alt="Old Post Lodge"
      width={600}
      height={196}
      priority
      className={className}
    />
  );
}
