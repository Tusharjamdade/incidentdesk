import apiClient from './client'

export async function listIncidentsApi(params) {
  const { data } = await apiClient.get('/incidents', { params })
  return data.data
}

export async function getIncidentApi(id) {
  const { data } = await apiClient.get(`/incidents/${id}`)
  return data.data.incident
}

export async function createIncidentApi(payload) {
  const { data } = await apiClient.post('/incidents', payload)
  return data.data.incident
}

export async function updateIncidentApi(id, payload) {
  const { data } = await apiClient.patch(`/incidents/${id}`, payload)
  return data.data.incident
}

export async function updateIncidentStatusApi(id, status) {
  const { data } = await apiClient.patch(`/incidents/${id}/status`, { status })
  return data.data.incident
}

export async function getTimelineApi(id) {
  const { data } = await apiClient.get(`/incidents/${id}/timeline`)
  return data.data.entries
}

export async function addCommentApi(id, message) {
  const { data } = await apiClient.post(`/incidents/${id}/timeline`, { message })
  return data.data.entry
}
