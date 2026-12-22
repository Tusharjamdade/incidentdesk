import apiClient from './client'

export async function listServicesApi() {
  const { data } = await apiClient.get('/services')
  return data.data.services
}

export async function createServiceApi(payload) {
  const { data } = await apiClient.post('/services', payload)
  return data.data.service
}

export async function updateServiceApi(id, payload) {
  const { data } = await apiClient.patch(`/services/${id}`, payload)
  return data.data.service
}

export async function deleteServiceApi(id) {
  const { data } = await apiClient.delete(`/services/${id}`)
  return data.data
}
