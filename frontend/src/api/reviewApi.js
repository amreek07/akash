import api from '@/api/axiosInstance'
import { endpoints } from '@/api/endpoints'

function unwrap(response) {
  const body = response?.data
  if (body && typeof body === 'object' && Object.prototype.hasOwnProperty.call(body, 'data')) {
    return body.data
  }
  return body
}

export const reviewApi = {
  list(params) {
    return api.get(endpoints.reviews, { params }).then(unwrap)
  },
  getById(id) {
    return api.get(endpoints.review(id)).then(unwrap)
  },
  create(payload) {
    return api.post(endpoints.reviews, payload).then(unwrap)
  },
  update(id, payload) {
    return api.put(endpoints.review(id), payload).then(unwrap)
  },
  remove(id) {
    return api.delete(endpoints.review(id)).then(unwrap)
  },
}
