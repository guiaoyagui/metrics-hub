// Pequeno helper para concatenar classes condicionalmente.
// Se você já tem clsx + tailwind-merge instalados, pode trocar por:
//   import { clsx } from "clsx";
//   import { twMerge } from "tailwind-merge";
//   export const cn = (...i) => twMerge(clsx(i));
export function cn(...inputs) {
  return inputs
    .flat(Infinity)
    .filter(Boolean)
    .filter((v) => typeof v === "string")
    .join(" ");
}
