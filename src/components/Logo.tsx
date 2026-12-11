import Image from "next/image";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center leading-none -my-1 sm:-my-2">
      <Image
        src="/logo.png"
        alt="TurboSpare"
        width={1024}
        height={500}
        priority
        className={`block h-14 w-auto object-contain sm:h-20 lg:h-24 ${
          light ? "drop-shadow-[0_2px_10px_rgba(255,255,255,0.14)]" : ""
        }`}
      />
    </span>
  );
}
