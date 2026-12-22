import apiClient from './client'

export async function getDashboardApi() {
  const { data } = await apiClient.get('/dashboard')
  return data.data
}
