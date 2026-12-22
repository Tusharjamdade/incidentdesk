import apiClient from './client'

export async function listUsersApi() {
  const { data } = await apiClient.get('/users')
  return data.data.users
}

export async function listAssigneesApi() {
  const { data } = await apiClient.get('/users/assignees')
  return data.data.assignees
}

export async function updateUserRoleApi(userId, role) {
  const { data } = await apiClient.patch(`/users/${userId}/role`, { role })
  return data.data.user
}
