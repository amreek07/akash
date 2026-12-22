import api from '@/api/axiosInstance'
import { endpoints } from '@/api/endpoints'

function unwrap(response) {
  const body = response?.data
  if (body && typeof body === 'object' && Object.prototype.hasOwnProperty.call(body, 'data')) {
    return body.data
  }
  return body
}

export const aboutApi = {
  get() {
    return api.get(endpoints.about).then(unwrap)
  },
  update(payload) {
    return api.put(endpoints.about, payload).then(unwrap)
  },
}
