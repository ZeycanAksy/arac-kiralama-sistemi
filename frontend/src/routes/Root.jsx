import { Outlet, ScrollRestoration } from 'react-router-dom'

/** Tüm rotaların kökü: sayfa değişince en üste kaydırır */
export default function Root() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}
