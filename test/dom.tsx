// Utilidades para tests de componentes (entorno jsdom).
import type { AnchorHTMLAttributes, ImgHTMLAttributes, ReactNode } from "react";

/** Sustituto de next/link: un <a> normal (fuera del router de Next). */
export function MockLink({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) {
  return (
    <a href={href} {...props}>
      {children}
    </a>
  );
}

/** Sustituto de next/image: un <img> normal sin props propias de Next. */
export function MockImage({ src, alt }: ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean; unoptimized?: boolean; priority?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={String(src)} alt={alt} />;
}
