import { fromApiDate } from './format'

/** URL'deki filtrelerden (API biçimi, string) arama formunun başlangıç değerleri */
export function searchDefaults(initial = {}) {
  const pickup = initial.pickup_branch ?? ''
  const ret = initial.return_branch ?? ''
  return {
    pickup_branch: pickup,
    same_return: !ret || ret === pickup,
    return_branch: ret,
    start: fromApiDate(initial.start) ?? undefined,
    end: fromApiDate(initial.end) ?? undefined,
    age: initial.age ?? '25',
  }
}
