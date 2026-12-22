const prisma = require('../config/prisma')
const AppError = require('../utils/AppError')
const { formatServiceWithHealth } = require('../utils/incidentHelpers')

async function listServices() {
  const services = await prisma.service.findMany({
    orderBy: { name: 'asc' },
    include: {
      incidents: {
        select: {
          id: true,
          severity: true,
          status: true,
        },
      },
    },
  })

  return services.map((service) =>
    formatServiceWithHealth(service, service.incidents)
  )
}

async function createService({ name, description }) {
  const existing = await prisma.service.findUnique({
    where: { name: name.trim() },
    select: { id: true },
  })

  if (existing) {
    throw new AppError('A service with this name already exists', 409, [
      { field: 'name', message: 'Service name must be unique' },
    ])
  }

  const service = await prisma.service.create({
    data: {
      name: name.trim(),
      description: description.trim(),
    },
  })

  return formatServiceWithHealth(service, [])
}

async function updateService(id, data) {
  const existing = await prisma.service.findUnique({
    where: { id },
    include: {
      incidents: {
        select: { id: true, severity: true, status: true },
      },
    },
  })

  if (!existing) {
    throw new AppError('Service not found', 404)
  }

  const updateData = {}
  if (data.name !== undefined) updateData.name = data.name.trim()
  if (data.description !== undefined) {
    updateData.description = data.description.trim()
  }

  if (Object.keys(updateData).length === 0) {
    throw new AppError('Provide at least one field to update', 400)
  }

  const updated = await prisma.service.update({
    where: { id },
    data: updateData,
  })

  return formatServiceWithHealth(updated, existing.incidents)
}

async function deleteService(id) {
  const existing = await prisma.service.findUnique({
    where: { id },
    select: { id: true, name: true },
  })

  if (!existing) {
    throw new AppError('Service not found', 404)
  }

  const incidentCount = await prisma.incident.count({
    where: { serviceId: id },
  })

  if (incidentCount > 0) {
    throw new AppError(
      `Cannot delete service "${existing.name}" because it has ${incidentCount} associated incident(s)`,
      409
    )
  }

  await prisma.service.delete({ where: { id } })
  return { id }
}

module.exports = {
  listServices,
  createService,
  updateService,
  deleteService,
}
