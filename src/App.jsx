import { Routes, Route, useLocation, useNavigationType } from 'react-router-dom'
import { useEffect, useLayoutEffect } from 'react'
import { CartProvider } from './context/CartContext'
import { ThemeProvider } from './context/ThemeContext'
import { ProductProvider } from './context/ProductContext'
import { AuthProvider } from './context/AuthContext'
import { SiteSaleProvider } from './context/SiteSaleContext'
import SiteSaleBanner from './components/SiteSaleBanner'
import { CompareProvider } from './context/CompareContext'
import CompareBar from './components/CompareBar'
import Compare from './pages/Compare'
import { WishlistProvider } from './context/WishlistContext'
import Wishlist from './pages/Wishlist'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import CartSidebar from './components/CartSidebar'
import AuthModal from './components/AuthModal'
import WhatsAppFloat from './components/WhatsAppFloat'
import ChatBot from './components/ChatBot'
import Home from './pages/Home'
import Shop from './pages/Shop'
import ProductDetail from './pages/ProductDetail'
import About from './pages/About'
import Account from './pages/Account'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminProducts from './pages/admin/AdminProducts'
import AdminProductForm from './pages/admin/AdminProductForm'
import AdminCategories from './pages/admin/AdminCategories'
import AdminBanners from './pages/admin/AdminBanners'
import AdminUsers from './pages/admin/AdminUsers'
import AdminOrders from './pages/admin/AdminOrders'
import Connect from './pages/Connect'
import Contact from './pages/Contact'
import Brands from './pages/Brands'
import Sale from './pages/Sale'

/**
 * Scroll restoration:
 * - On PUSH (clicking a link): scroll to top of new page.
 * - On POP (browser back/forward, mobile swipe-back): restore the saved scroll position.
 * - On REPLACE (filter query changes): preserve current scroll.
 * Positions are keyed by location.key in sessionStorage so they survive within a tab.
 */
function ScrollRestoration() {
  const location = useLocation()
  const navType = useNavigationType()

  // Disable the browser's native restoration so we control it
  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual'
    }
  }, [])

  // Save scroll position for the current key before navigating away
  useEffect(() => {
    const save = () => {
      try {
        sessionStorage.setItem(`eyzo-scroll-${location.key}`, String(window.scrollY))
      } catch {}
    }
    window.addEventListener('pagehide', save)
    return () => {
      save() // also save when this location unmounts (route change)
      window.removeEventListener('pagehide', save)
    }
  }, [location.key])

  // Apply the right scroll behaviour for the new location
  useLayoutEffect(() => {
    if (navType === 'POP') {
      // Back / forward — restore where they were
      const stored = sessionStorage.getItem(`eyzo-scroll-${location.key}`)
      const y = stored ? parseInt(stored, 10) : 0
      // Two-phase scroll: once now, once after layout settles (handles async data)
      window.scrollTo(0, y)
      const t = setTimeout(() => window.scrollTo(0, y), 80)
      return () => clearTimeout(t)
    }
    if (navType === 'PUSH') {
      window.scrollTo(0, 0)
    }
    // navType === 'REPLACE' → keep current scroll (filter / sort changes)
  }, [location.key, navType])

  return null
}

function StorefrontLayout() {
  return (
    <>
      <SiteSaleBanner />
      <Navbar />
      <CartSidebar />
      <AuthModal />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/brands" element={<Brands />} />
        <Route path="/sale" element={<Sale />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/account" element={<Account />} />
      </Routes>
      <Footer />
      <WhatsAppFloat />
      <ChatBot />
      <CompareBar />
    </>
  )
}

export default function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')
  const isStandalone = location.pathname === '/connect'

  return (
    <ThemeProvider>
      <AuthProvider>
        <ProductProvider>
          <SiteSaleProvider>
          <WishlistProvider>
          <CompareProvider>
          <CartProvider>
            <ScrollRestoration />
            {isAdmin ? (
              <Routes>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="products/new" element={<AdminProductForm />} />
                  <Route path="products/edit/:id" element={<AdminProductForm />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="banners" element={<AdminBanners />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="orders" element={<AdminOrders />} />
                </Route>
              </Routes>
            ) : isStandalone ? (
              <Routes>
                <Route path="/connect" element={<Connect />} />
              </Routes>
            ) : (
              <StorefrontLayout />
            )}
          </CartProvider>
          </CompareProvider>
          </WishlistProvider>
          </SiteSaleProvider>
        </ProductProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
