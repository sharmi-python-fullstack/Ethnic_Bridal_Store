import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import AboutSection from './AboutSection'
import StoreChatbot from '../common/StoreChatbot'
import { StoreLocationProvider } from '../../context/StoreLocationContext'

const Layout = () => {
  return (
    <StoreLocationProvider><div className="min-h-screen flex flex-col bg-brand-cream">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <AboutSection />
      <Footer />
      <StoreChatbot />
    </div></StoreLocationProvider>
  )
}

export default Layout
