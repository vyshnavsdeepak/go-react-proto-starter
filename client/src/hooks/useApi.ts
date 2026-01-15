const API_BASE = '/api/v1'

export interface ApiError {
  code: string
  message: string
  errors?: { field: string; message: string }[]
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = await response.json()
    throw error
  }
  return response.json()
}

export const api = {
  // Contacts
  contacts: {
    list: (params?: URLSearchParams) =>
      fetch(`${API_BASE}/contacts?${params ?? ''}`).then(handleResponse),
    get: (id: string) =>
      fetch(`${API_BASE}/contacts/${id}`).then(handleResponse),
    create: (data: unknown) =>
      fetch(`${API_BASE}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(handleResponse),
    update: (id: string, data: unknown) =>
      fetch(`${API_BASE}/contacts/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: string) =>
      fetch(`${API_BASE}/contacts/${id}`, { method: 'DELETE' }).then(
        handleResponse
      ),
    import: (data: unknown) =>
      fetch(`${API_BASE}/contacts/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(handleResponse),
  },

  // Deals
  deals: {
    list: (params?: URLSearchParams) =>
      fetch(`${API_BASE}/deals?${params ?? ''}`).then(handleResponse),
    get: (id: string) => fetch(`${API_BASE}/deals/${id}`).then(handleResponse),
    create: (data: unknown) =>
      fetch(`${API_BASE}/deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(handleResponse),
    update: (id: string, data: unknown) =>
      fetch(`${API_BASE}/deals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: string) =>
      fetch(`${API_BASE}/deals/${id}`, { method: 'DELETE' }).then(
        handleResponse
      ),
  },

  // Activities
  activities: {
    list: (params?: URLSearchParams) =>
      fetch(`${API_BASE}/activities?${params ?? ''}`).then(handleResponse),
    get: (id: string) =>
      fetch(`${API_BASE}/activities/${id}`).then(handleResponse),
    create: (data: unknown) =>
      fetch(`${API_BASE}/activities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(handleResponse),
    update: (id: string, data: unknown) =>
      fetch(`${API_BASE}/activities/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      }).then(handleResponse),
    delete: (id: string) =>
      fetch(`${API_BASE}/activities/${id}`, { method: 'DELETE' }).then(
        handleResponse
      ),
    timeline: (contactId: string) =>
      fetch(`${API_BASE}/activities/timeline?contactId=${contactId}`).then(
        handleResponse
      ),
  },
}
