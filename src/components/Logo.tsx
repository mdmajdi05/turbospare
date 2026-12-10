import Image from "next/image";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center">
      <Image
        src="/logo.png"
        alt="TurboSpare"
        width={1024}
        height={500}
        priority
        className={`h-11 w-auto object-contain sm:h-14 lg:h-16 ${
          light ? "drop-shadow-[0_2px_10px_rgba(255,255,255,0.14)]" : ""
        }`}
      />
    </span>
  );
}
