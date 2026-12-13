import { createBrowserRouter } from 'react-router-dom'
import PanelLayout from '../layouts/PanelLayout'
import PublicLayout from '../layouts/PublicLayout'
import AdminManageSection from '../pages/admin/AdminManageSection'
import ComingSoon from '../pages/ComingSoon'
import Forbidden from '../pages/errors/Forbidden'
import NotFound from '../pages/errors/NotFound'
import RouteError from '../pages/errors/RouteError'
import { EXTRA_ROUTES } from '../components/layout/siteNav'
import { ROLES, ROUTES } from '../utils/constants'
import GuestRoute from './GuestRoute'
import { page } from './lazyPage'
import Root from './Root'
import PrivateRoute from './PrivateRoute'
import RoleRoute from './RoleRoute'

const soon = (title, phase) => ({ element: <ComingSoon title={title} phase={phase} /> })

export const routes = [
  {
    element: <Root />,
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, lazy: page(() => import('../pages/public/Home')) },
          { path: ROUTES.VEHICLES.slice(1), lazy: page(() => import('../pages/public/Vehicles')) },
          { path: `${ROUTES.VEHICLES.slice(1)}/:id`, lazy: page(() => import('../pages/public/VehicleDetail')) },
          { path: EXTRA_ROUTES.CAMPAIGNS.slice(1), lazy: page(() => import('../pages/public/Campaigns')) },
          { path: EXTRA_ROUTES.BRANCHES.slice(1), lazy: page(() => import('../pages/public/Branches')) },
          { path: EXTRA_ROUTES.CORPORATE.slice(1), lazy: page(() => import('../pages/public/Corporate')) },
          { path: ROUTES.ABOUT.slice(1), lazy: page(() => import('../pages/static/About')) },
          { path: ROUTES.CONTACT.slice(1), lazy: page(() => import('../pages/static/Contact')) },
          { path: ROUTES.FAQ.slice(1), lazy: page(() => import('../pages/static/Faq')) },
          { path: ROUTES.TERMS.slice(1), lazy: page(() => import('../pages/static/LegalPages'), 'Terms') },
          { path: ROUTES.KVKK.slice(1), lazy: page(() => import('../pages/static/LegalPages'), 'Kvkk') },
          { path: ROUTES.PRIVACY.slice(1), lazy: page(() => import('../pages/static/LegalPages'), 'Privacy') },
          { path: ROUTES.FORBIDDEN.slice(1), element: <Forbidden /> },
          ...(import.meta.env.DEV ? [{ path: '_ui', lazy: page(() => import('../pages/dev/UiKit')) }] : []),

          {
            element: <GuestRoute />,
            children: [
              { path: ROUTES.LOGIN.slice(1), lazy: page(() => import('../pages/auth/Login')) },
              { path: ROUTES.REGISTER.slice(1), lazy: page(() => import('../pages/auth/Register')) },
            ],
          },

          {
            element: <PrivateRoute />,
            children: [
              { path: ROUTES.PROFILE.slice(1), lazy: page(() => import('../pages/account/ProfilePage')) },
              {
                element: <RoleRoute roles={[ROLES.CUSTOMER]} />,
                children: [
                  { path: 'rezervasyon/:aracId', lazy: page(() => import('../pages/account/CheckoutPage')) },
                  { path: ROUTES.MY_RESERVATIONS.slice(1), lazy: page(() => import('../pages/account/MyReservationsPage')) },
                  { path: 'hesabim/rezervasyonlar/:id', lazy: page(() => import('../pages/account/MyReservationsPage')) },
                ],
              },
              {
                element: <RoleRoute roles={[ROLES.COMPANY_OWNER]} />,
                children: [
                  { path: ROUTES.COMPANY.slice(1), lazy: page(() => import('../pages/company/CompanyDashboard')) },
                ],
              },
            ],
          },

          { path: '*', element: <NotFound /> },
        ],
      },

      {
        element: <PrivateRoute />,
        children: [
          {
            element: <RoleRoute roles={[ROLES.STAFF, ROLES.ADMIN]} standalone />,
            children: [
              {
                element: <PanelLayout section="staff" />,
                children: [
                  { path: ROUTES.STAFF.slice(1), ...soon('Günlük Özet', 4) },
                  { path: ROUTES.STAFF_PENDING.slice(1), ...soon('Bekleyen Talepler', 4) },
                  { path: ROUTES.STAFF_OPERATIONS.slice(1), ...soon('Teslim ve İade', 4) },
                ],
              },
            ],
          },

          {
            element: <RoleRoute roles={[ROLES.ADMIN]} standalone />,
            children: [
              {
                element: <PanelLayout section="admin" />,
                children: [
                  { path: ROUTES.ADMIN_APPROVALS.slice(1), lazy: page(() => import('../pages/admin/AdminApprovals')) },
                  { path: ROUTES.ADMIN.slice(1), lazy: page(() => import('../pages/admin/AdminDashboard')) },
                  { path: ROUTES.ADMIN_VEHICLES.slice(1), element: <AdminManageSection section="vehicles" /> },
                  { path: ROUTES.ADMIN_CATEGORIES.slice(1), element: <AdminManageSection section="categories" /> },
                  { path: ROUTES.ADMIN_BRANCHES.slice(1), element: <AdminManageSection section="branches" /> },
                  { path: ROUTES.ADMIN_EXTRAS.slice(1), element: <AdminManageSection section="extras" /> },
                  { path: ROUTES.ADMIN_COUPONS.slice(1), element: <AdminManageSection section="coupons" /> },
                  { path: ROUTES.ADMIN_RESERVATIONS.slice(1), element: <AdminManageSection section="reservations" /> },
                  { path: ROUTES.ADMIN_USERS.slice(1), element: <AdminManageSection section="users" /> },
                  { path: ROUTES.ADMIN_REVIEWS.slice(1), element: <AdminManageSection section="reviews" /> },
                  { path: ROUTES.ADMIN_MESSAGES.slice(1), element: <AdminManageSection section="messages" /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]

export const createRouter = () => createBrowserRouter(routes)