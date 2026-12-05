import { Navigate, Route, Routes } from 'react-router'
import { CartPage } from './pages/CartPage'
import { Layout } from './components/layout/Layout'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProductPage } from './pages/ProductPage'
import { StorePage } from './pages/StorePage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* The homepage is built in a later phase; until then / opens the store. */}
        <Route index element={<Navigate to="/store" replace />} />
        <Route path="store" element={<StorePage />} />
        <Route path="product/:slug" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
