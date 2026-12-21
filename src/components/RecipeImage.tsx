import Image from "next/image";
import { IconPot } from "@/components/icons";

type Props = { src: string | null; alt: string; sizes: string; priority?: boolean };

/**
 * Foto de la receta (URL externa, sin optimizar para no depender de remotePatterns)
 * o, si no hay, un fondo de barro con el icono de la olla.
 */
export function RecipeImage({ src, alt, sizes, priority = false }: Props) {
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-terracotta/25 to-amber/20 text-terracotta">
        <IconPot size={56} />
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized className="object-cover" />;
}
