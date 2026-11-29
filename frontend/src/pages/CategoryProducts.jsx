import { Navigate, useParams } from 'react-router-dom'

// Use the same complete, paginated catalog for category links and filters.
export default function CategoryProducts() {
  const { slug } = useParams()
  return <Navigate to={`/products?category=${encodeURIComponent(slug)}`} replace />
}
