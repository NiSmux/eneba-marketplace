import { Route, Routes } from 'react-router'
import { ErrorBoundary } from './components/ErrorBoundary'
import { RequireAuth } from './components/auth/RequireAuth'
import { CheckoutLayout } from './components/layout/CheckoutLayout'
import { Layout } from './components/layout/Layout'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { OrderPage } from './pages/OrderPage'
import { OrdersPage } from './pages/OrdersPage'
import { ProductPage } from './pages/ProductPage'
import { RegisterPage } from './pages/RegisterPage'
import { StorePage } from './pages/StorePage'

export default function App() {
  return (
    <ErrorBoundary>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="store" element={<StorePage />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        {/* Pages for signed-in users only. */}
        <Route element={<RequireAuth />}>
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* The buying flow has its own slim header with the 3-step progress. */}
      <Route element={<CheckoutLayout />}>
        <Route path="cart" element={<CartPage />} />
        <Route element={<RequireAuth />}>
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="checkout/success/:id" element={<OrderPage confirmation />} />
        </Route>
      </Route>
    </Routes>
    </ErrorBoundary>
  )
}
