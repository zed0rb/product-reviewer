import axios, { AxiosError} from 'axios'
import { PB_URL } from '@/config/env'

export const http = axios.create({
  baseURL: `${PB_URL}/api`,
})

http.interceptors.response.use(
  r => r,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (err: AxiosError<any>) => {
    if (!err.response) {
      err.message = 'Network error. Please try again.'
      return Promise.reject(err)
    }

    const status = err.response.status
    const data = err.response.data as { message?: string }
    const base = data?.message || (status >= 500 ? 'Server error' : 'Request failed')
    err.message = `${base} (HTTP ${status})`

    return Promise.reject(err)
  }
)

export default http