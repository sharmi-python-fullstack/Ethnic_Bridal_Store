import { createContext, useContext, useEffect, useState } from 'react'
import axiosInstance from '../api/axios'

const StoreLocationContext = createContext({ location: null, loading: true, error: false })

export function StoreLocationProvider({ children }) {
  const [state, setState] = useState({ location: null, loading: true, error: false })

  useEffect(() => {
    let active = true
    axiosInstance.get('/api/store-location/')
      .then(({ data }) => { if (active) setState({ location: data?.address ? data : null, loading: false, error: false }) })
      .catch(() => { if (active) setState({ location: null, loading: false, error: true }) })
    return () => { active = false }
  }, [])

  return <StoreLocationContext.Provider value={state}>{children}</StoreLocationContext.Provider>
}

export function useStoreLocation() {
  return useContext(StoreLocationContext)
}
