/** Koşullu sınıf birleştirici: cn('a', false && 'b', ['c']) -> 'a c' */
export function cn(...parts) {
  return parts
    .flat(Infinity)
    .filter(Boolean)
    .join(' ')
}
