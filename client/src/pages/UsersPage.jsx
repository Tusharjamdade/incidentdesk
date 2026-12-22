import { useCallback, useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { listUsersApi, updateUserRoleApi } from '../api/usersApi'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { ROLES } from '../utils/constants'
import { extractApiError, formatDateTime } from '../utils/formatters'
import { RoleBadge } from '../components/Badge'
import EmptyState from '../components/EmptyState'
import ErrorBanner from '../components/ErrorBanner'
import { Skeleton } from '../components/Skeleton'

export default function UsersPage() {
  const { user: currentUser } = useAuth()
  const { showToast } = useToast()

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const loadUsers = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await listUsersApi()
      setUsers(list)
    } catch (err) {
      setError(extractApiError(err, 'Failed to load users'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUsers()
  }, [loadUsers])

  async function handleRoleChange(targetUser, newRole) {
    setUpdatingId(targetUser.id)
    try {
      const updated = await updateUserRoleApi(targetUser.id, newRole)
      setUsers((prev) =>
        prev.map((item) =>
          item.id === updated.id ? { ...item, role: updated.role } : item
        )
      )
      showToast(`Updated ${targetUser.name}'s role to ${newRole}`, 'success')
    } catch (err) {
      showToast(extractApiError(err, 'Failed to update role'), 'error')
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Users & Roles</h2>
          <p className="page-subtitle">
            Manage team permissions. Admins cannot change their own role, and users with unresolved assigned incidents cannot be demoted to viewer.
          </p>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadUsers} />}

      <div className="card">
        {loading && (
          <div style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Skeleton height={22} />
            <Skeleton height={22} />
            <Skeleton height={22} />
          </div>
        )}

        {!loading && users.length === 0 && (
          <EmptyState
            icon={<Users size={20} />}
            title="No users found"
            description="Registered team members will appear here."
          />
        )}

        {!loading && users.length > 0 && (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Current role</th>
                  <th>Unresolved assigned</th>
                  <th>Joined</th>
                  <th>Change role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((member) => {
                  const isSelf = member.id === currentUser?.id
                  return (
                    <tr key={member.id}>
                      <td style={{ fontWeight: 600 }}>
                        {member.name}
                        {isSelf && (
                          <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                            {' '}
                            (you)
                          </span>
                        )}
                      </td>
                      <td>{member.email}</td>
                      <td>
                        <RoleBadge role={member.role} />
                      </td>
                      <td>{member.unresolvedAssignedCount ?? 0}</td>
                      <td style={{ color: 'var(--text-muted)' }}>
                        {formatDateTime(member.createdAt)}
                      </td>
                      <td>
                        <label htmlFor={`role-${member.id}`} className="sr-only">
                          Role for {member.name}
                        </label>
                        <select
                          id={`role-${member.id}`}
                          className="form-control"
                          style={{ width: 130, minHeight: 34 }}
                          value={member.role}
                          disabled={isSelf || updatingId === member.id}
                          onChange={(e) => handleRoleChange(member, e.target.value)}
                        >
                          {ROLES.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
