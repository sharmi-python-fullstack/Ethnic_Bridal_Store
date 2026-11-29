import { Link } from 'react-router-dom'
import { GiLotus } from 'react-icons/gi'

export default function AboutSection() {
  return (
    <section id="about-shaaz" className="about-shaaz" aria-labelledby="about-shaaz-title">
      <div className="about-shaaz-inner">
        <GiLotus className="about-shaaz-icon" aria-hidden="true" />
        <span className="about-shaaz-eyebrow">TRADITION, WORN BEAUTIFULLY</span>
        <h2 id="about-shaaz-title">About <em>Shaaz Ethnicwear</em></h2>
        <div className="about-shaaz-rule"><span>✦</span></div>
        <p>Welcome to Shaaz Ethnicwear, where the beauty of tradition meets the joy of dressing for your most meaningful moments. From bridal celebrations to festive gatherings, our collection brings together styles made for the occasions you cherish.</p>
        <p>Explore graceful sarees, beautiful bridal wear and festive pieces chosen to help you express your own style. We believe every celebration deserves an outfit that feels as special as the memories you make in it.</p>
        <p>Whether you are discovering a new favourite online or planning a visit to our store, we are delighted to be part of your celebration.</p>
        <Link to="/products" className="about-shaaz-link">EXPLORE OUR COLLECTION <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  )
}
