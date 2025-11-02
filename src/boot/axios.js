import { boot } from 'quasar/wrappers'
import axios from 'axios'
import { useAuthStore } from 'src/stores/auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API || 'http://localhost:5293',
})

export default boot(({ router }) => {
  const auth = useAuthStore()

  api.interceptors.request.use((config) => {
    if (auth.token) {
      config.headers.Authorization = `Bearer ${auth.token}`
    }
    return config
  })

  api.interceptors.response.use(
    (r) => r,
    (error) => {
      if (error.response?.status === 401) {
        auth.logout()
        router.replace('/login')
      }
      return Promise.reject(error)
    },
  )
})

export { api }
