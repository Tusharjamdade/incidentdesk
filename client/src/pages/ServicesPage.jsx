import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Server, Trash2 } from 'lucide-react'
import { deleteServiceApi, listServicesApi } from '../api/servicesApi'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { extractApiError } from '../utils/formatters'
import Button from '../components/Button'
import Card from '../components/Card'
import { HealthBadge } from '../components/Badge'
import EmptyState from '../components/EmptyState'
import ErrorBanner from '../components/ErrorBanner'
import { SkeletonCard } from '../components/Skeleton'
import ServiceFormModal from '../components/ServiceFormModal'
import ConfirmModal from '../components/ConfirmModal'

export default function ServicesPage() {
  const { isAdmin } = useAuth()
  const { showToast } = useToast()

  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingService, setEditingService] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadServices = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const list = await listServicesApi()
      setServices(list)
    } catch (err) {
      setError(extractApiError(err, 'Failed to load services'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  function handleSaved(_saved, isEditing) {
    setFormOpen(false)
    setEditingService(null)
    showToast(isEditing ? 'Service updated' : 'Service created', 'success')
    loadServices()
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteServiceApi(deleteTarget.id)
      showToast(`Deleted "${deleteTarget.name}"`, 'success')
      setDeleteTarget(null)
      loadServices()
    } catch (err) {
      showToast(extractApiError(err, 'Failed to delete service'), 'error')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2 className="page-title">Services</h2>
          <p className="page-subtitle">
            Monitor health status calculated automatically from open incidents.
          </p>
        </div>

        {isAdmin && (
          <Button
            onClick={() => {
              setEditingService(null)
              setFormOpen(true)
            }}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add service</span>
          </Button>
        )}
      </div>

      {error && <ErrorBanner message={error} onRetry={loadServices} />}

      {loading && (
        <div className="services-grid">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {!loading && services.length === 0 && (
        <Card>
          <EmptyState
            icon={<Server size={20} />}
            title="No services yet"
            description={
              isAdmin
                ? 'Add your first production service to start tracking incidents.'
                : 'No services have been configured yet.'
            }
            action={
              isAdmin ? (
                <Button
                  onClick={() => {
                    setEditingService(null)
                    setFormOpen(true)
                  }}
                >
                  <Plus size={16} aria-hidden="true" />
                  <span>Add service</span>
                </Button>
              ) : null
            }
          />
        </Card>
      )}

      {!loading && services.length > 0 && (
        <div className="services-grid">
          {services.map((service) => (
            <article key={service.id} className="card service-card">
              <div className="service-card-head">
                <h3 className="service-card-title">{service.name}</h3>
                <HealthBadge health={service.health} />
              </div>
              <p className="service-card-desc">{service.description}</p>
              <div className="service-card-meta">
                <span>
                  {service.unresolvedCount} unresolved · {service.totalIncidents} total
                </span>

                {isAdmin && (
                  <div className="service-card-actions">
                    <Button
                      variant="ghost"
                      size="icon"
                      style={{ width: 30, height: 30 }}
                      aria-label={`Edit ${service.name}`}
                      onClick={() => {
                        setEditingService(service)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      style={{ width: 30, height: 30, color: 'var(--danger)' }}
                      aria-label={`Delete ${service.name}`}
                      onClick={() => setDeleteTarget(service)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {isAdmin && (
        <>
          <ServiceFormModal
            isOpen={formOpen}
            service={editingService}
            onClose={() => {
              setFormOpen(false)
              setEditingService(null)
            }}
            onSaved={handleSaved}
          />

          <ConfirmModal
            isOpen={Boolean(deleteTarget)}
            title="Delete service"
            message={`Are you sure you want to delete "${deleteTarget?.name}"? Services with incidents cannot be deleted.`}
            confirmLabel="Delete"
            loadingText="Deleting..."
            loading={deleting}
            onConfirm={handleDeleteConfirm}
            onCancel={() => setDeleteTarget(null)}
          />
        </>
      )}
    </>
  )
}
