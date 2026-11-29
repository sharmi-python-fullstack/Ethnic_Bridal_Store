import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiArrowLeft, FiArrowRight, FiClock, FiMapPin, FiNavigation, FiPhone } from 'react-icons/fi'
import { GiLotus } from 'react-icons/gi'
import { Swiper, SwiperSlide } from 'swiper/react'
import { A11y, Keyboard } from 'swiper/modules'
import 'swiper/css'
import { getCategories } from '../../api/products'
import axiosInstance from '../../api/axios'

function flattenCategories(items) {
  return items.flatMap((item) => [item, ...flattenCategories(item.children || [])])
}

function ChipGroup({ title, items, emptyMessage, renderItem, id }) {
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? items : items.slice(0, 8)
  return (
    <section className="store-discovery-group" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {items.length ? <><div className="store-discovery-chips" id={`${id}-items`}>{visible.map(renderItem)}</div>{items.length > 8 && <button type="button" className="store-discovery-toggle" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} aria-controls={`${id}-items`}>{expanded ? 'Show less' : `Show more (${items.length - 8})`}</button>}</> : <p className="store-discovery-empty">{emptyMessage}</p>}
    </section>
  )
}

export default function StoreDiscovery() {
  const [categories, setCategories] = useState([])
  const [data, setData] = useState({ tags: [], localities: [], stores: [] })
  const [categoryStatus, setCategoryStatus] = useState('loading')
  const [dataStatus, setDataStatus] = useState('loading')
  const swiper = useRef(null)

  useEffect(() => {
    let active = true
    getCategories().then(({ data: response }) => {
      if (!active) return
      setCategories(flattenCategories(Array.isArray(response) ? response : response.results || []))
      setCategoryStatus('ready')
    }).catch(() => { if (active) setCategoryStatus('error') })
    axiosInstance.get('/api/store-discovery/').then(({ data: response }) => {
      if (!active) return
      setData(response)
      setDataStatus('ready')
    }).catch(() => { if (active) setDataStatus('error') })
    return () => { active = false }
  }, [])

  const seenTags = new Set()
  const tags = [...data.tags, ...categories.map((item) => ({ id: `category-${item.id}`, name: item.name, search_query: item.name }))].filter((item) => {
    const key = item.name.trim().toLowerCase()
    if (!key || seenTags.has(key)) return false
    seenTags.add(key)
    return true
  })
  const categoryEmpty = categoryStatus === 'loading' ? 'Loading categories…' : categoryStatus === 'error' ? 'Categories are temporarily unavailable.' : 'Categories will appear here as they are added.'
  const discoveryEmpty = (message) => dataStatus === 'loading' ? 'Loading store details…' : dataStatus === 'error' ? 'Store details are temporarily unavailable.' : message

  return (
    <div className="store-discovery">
      <div className="store-discovery-grid">
        <ChipGroup id="store-categories" title="Categories" items={categories} emptyMessage={categoryEmpty} renderItem={(item) => <Link className="store-discovery-chip" key={item.id} to={`/category/${item.slug}`}>{item.name}</Link>} />
        <ChipGroup id="store-tags" title="Explore by tag" items={tags} emptyMessage={dataStatus === 'error' && categoryStatus === 'error' ? 'Tags are temporarily unavailable.' : 'Tags will appear here as they are added.'} renderItem={(item) => <Link className="store-discovery-chip" key={item.id} to={`/products?search=${encodeURIComponent(item.search_query || item.name)}`}>{item.name}</Link>} />
      </div>
      <ChipGroup id="store-localities" title="Localities" items={data.localities} emptyMessage={discoveryEmpty('Localities have not been added yet.')} renderItem={(item) => <a className="store-discovery-chip" key={item.id} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.map_query?.trim() || item.name)}`} target="_blank" rel="noopener noreferrer">{item.name}</a>} />

      <section className="store-branches" aria-labelledby="store-branches-title">
        <GiLotus aria-hidden="true" className="store-branches-flower" />
        <span className="store-branches-eyebrow">DISCOVER MORE OF SHAAZ</span>
        <h2 id="store-branches-title">More <em>Shaaz stores</em></h2>
        {data.stores.length ? <div role="region" aria-roledescription="carousel" aria-label="Additional Shaaz stores">
          <Swiper modules={[A11y, Keyboard]} onSwiper={(instance) => { swiper.current = instance }} keyboard={{ enabled: true, onlyInViewport: true }} rewind spaceBetween={18} slidesPerView={1} breakpoints={{ 650: { slidesPerView: 2 }, 1000: { slidesPerView: 3 } }}>
            {data.stores.map((store) => <SwiperSlide key={store.id}><article className="store-branch-card">
              <span className="store-branch-icon"><FiMapPin /></span><h3>{store.name}</h3>{store.is_example && <span className="store-branch-example">EXAMPLE ONLY</span>}<p>{store.address}</p>
              {store.opening_hours && <div className="store-branch-hours"><FiClock /> <span>{store.opening_hours}</span></div>}
              {!store.is_example && <div className="store-branch-links">{store.phone && <a href={`tel:${store.phone.replace(/[^+\d]/g, '')}`}><FiPhone /> {store.phone}</a>}<a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(store.map_query?.trim() || store.address)}`} target="_blank" rel="noopener noreferrer"><FiNavigation /> Directions</a></div>}
            </article></SwiperSlide>)}
          </Swiper>
          {data.stores.length > 1 && <div className="store-branch-controls"><button type="button" onClick={() => swiper.current?.slidePrev()} aria-label="Previous stores"><FiArrowLeft /></button><button type="button" onClick={() => swiper.current?.slideNext()} aria-label="Next stores"><FiArrowRight /></button></div>}
        </div> : <p className="store-discovery-empty">{discoveryEmpty('No additional Shaaz stores have been added yet.')}</p>}
      </section>
    </div>
  )
}
