import { useEffect, useState } from 'react'
import { createIncidentApi } from '../api/incidentsApi'
import { SEVERITIES } from '../utils/constants'
import { extractApiError, extractFieldErrors } from '../utils/formatters'
import Modal from './Modal'
import Input from './Input'
import Textarea from './Textarea'
import Select from './Select'
import Button from './Button'

const initialForm = {
  title: '',
  description: '',
  serviceId: '',
  severity: 'SEV2',
  assigneeId: '',
}

export default function CreateIncidentModal({
  isOpen,
  services,
  assignees,
  onClose,
  onCreated,
}) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setForm({
        ...initialForm,
        serviceId: services[0]?.id || '',
      })
      setErrors({})
      setFormError('')
    }
  }, [isOpen, services])

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (form.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters'
    }
    if (form.description.trim().length < 5) {
      nextErrors.description = 'Description must be at least 5 characters'
    }
    if (!form.serviceId) {
      nextErrors.serviceId = 'Please select a service'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSaving(true)
    setErrors({})
    setFormError('')

    try {
      const incident = await createIncidentApi({
        title: form.title.trim(),
        description: form.description.trim(),
        serviceId: form.serviceId,
        severity: form.severity,
        assigneeId: form.assigneeId || null,
      })
      onCreated(incident)
    } catch (error) {
      setErrors(extractFieldErrors(error))
      setFormError(extractApiError(error, 'Failed to create incident'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      title="Report new incident"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="create-incident-form" loading={saving}>
            Create incident
          </Button>
        </>
      }
    >
      <form id="create-incident-form" className="form-stack" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="alert alert-danger" role="alert">
            {formError}
          </div>
        )}

        <Input
          label="Title"
          placeholder="e.g. Payments API returning 502 errors"
          value={form.title}
          error={errors.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />

        <Textarea
          label="Description"
          placeholder="Describe impact, symptoms, and affected customers..."
          value={form.description}
          error={errors.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          required
        />

        <div className="form-row">
          <Select
            label="Service"
            value={form.serviceId}
            error={errors.serviceId}
            onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
            required
          >
            <option value="">Select a service</option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </Select>

          <Select
            label="Severity"
            value={form.severity}
            error={errors.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
          >
            {SEVERITIES.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </Select>
        </div>

        <Select
          label="Assignee (optional)"
          value={form.assigneeId}
          error={errors.assigneeId}
          onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
          hint="Only engineers and admins can be assigned to incidents."
        >
          <option value="">Unassigned</option>
          {assignees.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name} ({person.role})
            </option>
          ))}
        </Select>
      </form>
    </Modal>
  )
}
