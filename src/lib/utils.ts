import { type ClassValue, clsx } from "clsx"

/** Joins class names. It does not settle conflicts: never pass two classes that set the same thing. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}
