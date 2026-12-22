import { useEffect, useState } from 'react'
import { createServiceApi, updateServiceApi } from '../api/servicesApi'
import { extractApiError, extractFieldErrors } from '../utils/formatters'
import Modal from './Modal'
import Input from './Input'
import Textarea from './Textarea'
import Button from './Button'

export default function ServiceFormModal({
  isOpen,
  service,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(service)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setName(service?.name || '')
      setDescription(service?.description || '')
      setErrors({})
      setFormError('')
    }
  }, [isOpen, service])

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (name.trim().length < 2) {
      nextErrors.name = 'Service name must be at least 2 characters'
    }
    if (description.trim().length < 2) {
      nextErrors.description = 'Description must be at least 2 characters'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    setErrors({})
    setFormError('')

    try {
      const saved = isEditing
        ? await updateServiceApi(service.id, {
            name: name.trim(),
            description: description.trim(),
          })
        : await createServiceApi({
            name: name.trim(),
            description: description.trim(),
          })
      onSaved(saved, isEditing)
    } catch (error) {
      setErrors(extractFieldErrors(error))
      setFormError(extractApiError(error, 'Failed to save service'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title={isEditing ? 'Edit service' : 'Add service'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="service-form" loading={saving}>
            {isEditing ? 'Save changes' : 'Create service'}
          </Button>
        </>
      }
    >
      <form id="service-form" className="form-stack" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="alert alert-danger" role="alert">
            {formError}
          </div>
        )}

        <Input
          label="Service name"
          placeholder="e.g. Payments API"
          value={name}
          error={errors.name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <Textarea
          label="Description"
          placeholder="What does this service handle?"
          value={description}
          error={errors.description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </form>
    </Modal>
  )
}
