import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowLeft, FiArrowRight, FiPause, FiPlay, FiStar } from 'react-icons/fi'
import { Swiper, SwiperSlide } from 'swiper/react'
import { A11y, Keyboard } from 'swiper/modules'
import 'swiper/css'
import axiosInstance from '../../api/axios'

export default function Testimonials() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [paused, setPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const swiper = useRef(null)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    let active = true
    const load = async () => {
      let page = 1
      let collected = []
      try {
        while (active) {
          const { data } = await axiosInstance.get('/api/products/testimonials/', { params: { page, page_size: 100 } })
          collected = collected.concat(data.results)
          if (!active) return
          setReviews(collected)
          setLoading(false)
          if (!data.next) break
          page += 1
        }
      } catch {
        if (active) { setError(true); setLoading(false) }
      }
    }
    load()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (reviews.length < 2 || paused || interacting || reducedMotion) return undefined
    const timer = window.setInterval(() => {
      if (!document.hidden && swiper.current && !swiper.current.destroyed) swiper.current.slideNext()
    }, 5000)
    return () => window.clearInterval(timer)
  }, [reviews.length, paused, interacting, reducedMotion])

  return (
    <section id="reviews" className="testimonials-section" aria-labelledby="testimonials-heading">
      <div className="testimonials-wrap">
        <div className="testimonials-heading">
          <span className="testimonials-eyebrow">WORDS FROM OUR CUSTOMERS</span>
          <h2 id="testimonials-heading">Stories from the <em>Shaaz family</em></h2>
          <p>Kind words shared by customers who have explored our collection.</p>
        </div>
        {loading ? <p className="testimonials-message" role="status">Loading customer reviews…</p> : error && !reviews.length ? (
          <p className="testimonials-message" role="status">Customer reviews are unavailable right now. Please try again later.</p>
        ) : reviews.length === 0 ? (
          <p className="testimonials-message">There are no customer reviews to share yet.</p>
        ) : (
          <div onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)} onFocus={() => setInteracting(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false) }} role="region" aria-roledescription="carousel" aria-label="Customer reviews">
            <Swiper modules={[A11y, Keyboard]} onSwiper={(instance) => { swiper.current = instance }} keyboard={{ enabled: true, onlyInViewport: true }} rewind spaceBetween={20} slidesPerView={1} breakpoints={{ 700: { slidesPerView: 2 }, 1050: { slidesPerView: 3 } }}>
              {reviews.map((review) => (
                <SwiperSlide key={review.id}>
                  <article className="testimonial-card">
                    <div className="testimonial-card-top"><div className="testimonial-stars" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, index) => <FiStar key={index} className={index < review.rating ? 'is-filled' : ''} aria-hidden="true" />)}</div><span className="testimonial-quote" aria-hidden="true">”</span></div>
                    <h3>{review.title}</h3><p className="testimonial-comment">“{review.comment}”</p>
                    <div className="testimonial-person"><span className="testimonial-avatar" aria-hidden="true">{review.user_name.charAt(0).toUpperCase()}</span><div><strong>{review.user_name}</strong>{review.product_slug ? <Link to={`/products/${review.product_slug}`}>{review.product_name}</Link> : <span>{review.product_name}</span>}</div></div>
                  </article>
                </SwiperSlide>
              ))}
            </Swiper>
            {reviews.length > 1 && <div className="testimonial-controls"><button type="button" onClick={() => swiper.current?.slidePrev()} aria-label="Previous reviews"><FiArrowLeft /></button><button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Play reviews' : 'Pause reviews'} disabled={reducedMotion} title={reducedMotion ? 'Automatic movement is disabled by your motion preference' : undefined}>{paused || reducedMotion ? <FiPlay /> : <FiPause />}</button><button type="button" onClick={() => swiper.current?.slideNext()} aria-label="Next reviews"><FiArrowRight /></button></div>}
            {error && <p className="testimonials-message" role="status">Some reviews could not be loaded. Please refresh to try again.</p>}
          </div>
        )}
      </div>
    </section>
  )
}
