import api from '@/api/axiosInstance'
import { endpoints } from '@/api/endpoints'

function unwrap(response) {
  const body = response?.data
  if (body && typeof body === 'object' && Object.prototype.hasOwnProperty.call(body, 'data')) {
    return body.data
  }
  return body
}

export const homeApi = {
  get() {
    return api.get(endpoints.home).then(unwrap)
  },
  update(payload) {
    return api.put(endpoints.home, payload).then(unwrap)
  },
}
