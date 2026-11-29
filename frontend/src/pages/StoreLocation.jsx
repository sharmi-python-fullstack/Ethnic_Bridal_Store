import { Link } from 'react-router-dom'
import { FiArrowRight, FiClock, FiMapPin, FiNavigation, FiPhone, FiShare2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useStoreLocation } from '../context/StoreLocationContext'
import StoreDiscovery from '../components/common/StoreDiscovery'

export default function StoreLocation() {
  const { location, loading, error } = useStoreLocation()
  const mapSearch = location?.map_query?.trim() || location?.address || ''
  const encodedLocation = encodeURIComponent(mapSearch)
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodedLocation}`
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedLocation}`

  const shareLocation = async () => {
    try {
      if (navigator.share) await navigator.share({ title: location.name, text: location.address, url: mapUrl })
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(mapUrl)
        toast.success('Map link copied to your clipboard')
      } else toast.error('Please open the map to share the location.')
    } catch (error) {
      if (error.name !== 'AbortError') toast.error('Could not share the location. Please open the map instead.')
    }
  }

  return (
    <div className="store-location-page">
      <div className="store-location-wrap">
        <nav className="store-location-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link><span aria-hidden="true">/</span><span>Our store</span>
        </nav>

        <div className="store-location-intro">
          <span className="store-location-eyebrow">A LITTLE CLOSER TO YOU</span>
          <h1>Come visit <em>Shaaz</em></h1>
          <p>Find your way to our store and discover something special for your celebration.</p>
        </div>

        {loading ? <p className="store-location-message" role="status">Loading store details…</p> : error ? (
          <p className="store-location-message" role="alert">We couldn’t load the store details right now. Please try again later.</p>
        ) : !location ? (
          <p className="store-location-message">Our store details will be available soon.</p>
        ) : (
          <div className="store-location-card">
            <section className="store-location-details" aria-labelledby="store-name">
              <div className="store-location-tag"><FiMapPin /> OUR BOUTIQUE</div>
              <h2 id="store-name">{location.name}</h2>
              <div className="store-location-divider" />
              <div className="store-location-detail"><span className="store-location-detail-icon"><FiMapPin /></span><div><h3>Find us</h3><p>{location.address}</p>{location.landmark && <p className="store-location-landmark">Landmark: {location.landmark}</p>}</div></div>
              {location.phone && <div className="store-location-detail"><span className="store-location-detail-icon"><FiPhone /></span><div><h3>Call us</h3><a href={`tel:${location.phone.replace(/[^+\d]/g, '')}`}>{location.phone}</a></div></div>}
              {location.opening_hours && <div className="store-location-detail"><span className="store-location-detail-icon"><FiClock /></span><div><h3>Opening hours</h3><p>{location.opening_hours}</p></div></div>}
              <div className="store-location-actions">
                <a className="store-location-primary" href={directionsUrl} target="_blank" rel="noopener noreferrer"><FiNavigation /> Get directions</a>
                <button type="button" className="store-location-secondary" onClick={shareLocation}><FiShare2 /> Share location</button>
              </div>
            </section>
            <div className="store-location-map">
              <iframe title={`Map showing ${location.name}`} src={`https://maps.google.com/maps?q=${encodedLocation}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
              <div className="store-location-map-footer"><span><FiMapPin /> {location.name}</span><a href={mapUrl} target="_blank" rel="noopener noreferrer">Open in Google Maps <FiArrowRight /></a></div>
            </div>
          </div>
        )}
        <StoreDiscovery />
      </div>
    </div>
  )
}
