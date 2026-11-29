import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { FiShoppingCart, FiHeart, FiUser, FiSearch, FiMenu, FiX, FiChevronDown, FiLogOut, FiPackage, FiSettings } from 'react-icons/fi'
import BrandLogo from '../common/BrandLogo'
import { logout } from '../../store/slices/authSlice'
import { clearCart } from '../../store/slices/cartSlice'
import { setWishlist } from '../../store/slices/wishlistSlice'
import { setCategories } from '../../store/slices/productSlice'
import { getCategories } from '../../api/products'
import { logoutApi } from '../../api/auth'
import toast from 'react-hot-toast'

const announcements = [
  <>Free Shipping on Orders Above ₹999</>,
  <>Use Code <span className="announcement-code">BRIDAL10</span> for 10% Off</>,
  <>New Year 2027 Collection: Coming Soon!</>,
]

function flattenCategories(categories, depth = 0) {
  return categories.flatMap((category) => [
    { ...category, depth }, ...flattenCategories(category.children || [], depth + 1),
  ])
}

export default function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, token } = useSelector((state) => state.auth)
  const { itemCount } = useSelector((state) => state.cart)
  const { items: wishlistItems } = useSelector((state) => state.wishlist)
  const { categories } = useSelector((state) => state.products)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [announcementIndex, setAnnouncementIndex] = useState(0)
  const userMenuRef = useRef(null)
  const categoryMenuRef = useRef(null)

  useEffect(() => {
    if (!categories.length) {
      getCategories().then((response) => {
        const data = Array.isArray(response.data) ? response.data : response.data.results || []
        dispatch(setCategories(data))
      }).catch(() => {})
    }
  }, [categories.length, dispatch])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setUserMenuOpen(false)
      if (categoryMenuRef.current && !categoryMenuRef.current.contains(event.target)) setCategoryMenuOpen(false)
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') { setUserMenuOpen(false); setCategoryMenuOpen(false); setMobileOpen(false) }
    }
    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => { document.removeEventListener('mousedown', handleClickOutside); document.removeEventListener('keydown', handleEscape) }
  }, [])

  useEffect(() => {
    setSearchQuery(location.pathname === '/products' ? new URLSearchParams(location.search).get('search') || '' : '')
    setMobileOpen(false)
    setCategoryMenuOpen(false)
    setUserMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const interval = window.setInterval(() => setAnnouncementIndex((current) => (current + 1) % announcements.length), 5000)
    return () => window.clearInterval(interval)
  }, [])

  const handleLogout = async () => {
    const refreshToken = localStorage.getItem('refreshToken')
    if (refreshToken) await logoutApi(refreshToken).catch(() => {})
    dispatch(logout())
    dispatch(clearCart())
    dispatch(setWishlist([]))
    setUserMenuOpen(false)
    toast.success('Logged out successfully!')
    navigate('/')
  }

  const handleSearch = (event) => {
    event.preventDefault()
    const query = searchQuery.trim()
    navigate(query ? `/products?search=${encodeURIComponent(query)}` : '/products')
    setMobileOpen(false)
  }

  const categoryLinks = flattenCategories(categories)
  const searchForm = (id) => (
    <form onSubmit={handleSearch} role="search" className="store-nav__search">
      <label htmlFor={id} className="sr-only">Search all products and categories</label>
      <input id={id} type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search sarees, lehengas & more" />
      <button type="submit" aria-label="Search products"><FiSearch size={19} /></button>
    </form>
  )

  return (
    <header className="sticky top-0 z-50 shadow-md">
      <div className="announcement-bar" aria-live="polite">
        <div className="announcement-bar__viewport">
          <div className="announcement-bar__track" style={{ transform: `translateX(-${announcementIndex * 100}%)` }}>
            {announcements.map((announcement, index) => <div className="announcement-bar__slide" key={index}>✦ &nbsp;{announcement}</div>)}
          </div>
        </div>
      </div>
      <nav className="store-nav" aria-label="Main navigation">
        <div className="store-nav__inner">
          <div className="store-nav__left">
            <button type="button" onClick={() => setMobileOpen(!mobileOpen)} className="store-nav__icon store-nav__menu-toggle" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen}>
              {mobileOpen ? <FiX size={23} /> : <FiMenu size={23} />}
            </button>
            <div className="store-nav__desktop-links">
              <Link to="/">Home</Link>
              <div className="relative" ref={categoryMenuRef}>
                <button type="button" onClick={() => setCategoryMenuOpen(!categoryMenuOpen)} aria-expanded={categoryMenuOpen} aria-controls="desktop-categories" className="store-nav__category-button">
                  Collections <FiChevronDown size={15} className={`transition-transform ${categoryMenuOpen ? 'rotate-180' : ''}`} />
                </button>
                {categoryMenuOpen && (
                  <div id="desktop-categories" className="store-nav__dropdown store-nav__categories">
                    <Link to="/products">All collections</Link>
                    {categoryLinks.map((category) => <Link key={category.id} to={`/category/${category.slug}`} style={{ paddingLeft: `${1 + category.depth * 0.8}rem` }}>{category.name}</Link>)}
                  </div>
                )}
              </div>
              <Link to="/products?is_featured=true">New arrivals</Link>
              <Link to="/faq">FAQs</Link>
              <Link to="/store-location">Our store</Link>
              <a href="#about-shaaz">About</a>
            </div>
          </div>

          <Link to="/" className="store-nav__brand" aria-label="Shaaz Ethnicwear home">
            <BrandLogo size="md" />
          </Link>

          <div className="store-nav__right">
            <div className="store-nav__desktop-search">{searchForm('desktop-store-search')}</div>
            <Link to="/wishlist" className="store-nav__icon store-nav__wishlist" aria-label="Wishlist">
              <FiHeart size={20} />
              {wishlistItems?.length > 0 && <span className="store-nav__badge">{wishlistItems.length}</span>}
            </Link>
            {token ? (
              <div className="relative" ref={userMenuRef}>
                <button type="button" onClick={() => setUserMenuOpen(!userMenuOpen)} className="store-nav__icon" aria-label="Account menu" aria-expanded={userMenuOpen}><FiUser size={21} /></button>
                {userMenuOpen && (
                  <div className="store-nav__dropdown store-nav__account">
                    <div className="px-4 py-3 border-b border-gray-100 text-sm"><strong className="block truncate">{user?.first_name} {user?.last_name}</strong><span className="block truncate text-gray-500">{user?.email}</span></div>
                    <Link to="/profile"><FiUser /> My Profile</Link>
                    <Link to="/orders"><FiPackage /> My Orders</Link>
                    {user?.is_staff && <Link to="/admin-dashboard"><FiSettings /> Admin Dashboard</Link>}
                    <button type="button" onClick={handleLogout}><FiLogOut /> Logout</button>
                  </div>
                )}
              </div>
            ) : <Link to="/login" className="store-nav__icon" aria-label="Sign in"><FiUser size={21} /></Link>}
            <Link to={token ? '/cart' : '/login'} className="store-nav__icon" aria-label="Shopping cart">
              <FiShoppingCart size={21} />
              {itemCount > 0 && <span className="store-nav__badge">{itemCount > 99 ? '99+' : itemCount}</span>}
            </Link>
          </div>
        </div>
        <div className="store-nav__mobile-search">{searchForm('mobile-store-search')}</div>
        {mobileOpen && (
          <div className="store-nav__mobile-menu">
            <Link to="/">Home</Link><Link to="/products">All collections</Link><Link to="/products?is_featured=true">New arrivals</Link><Link to="/faq">FAQs</Link><Link to="/store-location">Our store</Link><a href="#about-shaaz" onClick={() => setMobileOpen(false)}>About</a>
            <div className="store-nav__mobile-label">Shop by category</div>
            {categoryLinks.map((category) => <Link key={category.id} to={`/category/${category.slug}`} style={{ paddingLeft: `${1 + category.depth * 0.8}rem` }}>{category.name}</Link>)}
            <Link to="/wishlist">My wishlist</Link>
            {!token && <Link to="/register">Create an account</Link>}
          </div>
        )}
      </nav>
    </header>
  )
}
