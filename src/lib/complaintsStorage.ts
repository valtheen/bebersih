// Shared storage for complaints system
// In production, this would be replaced with API calls

const STORAGE_KEY = 'bebersih_complaints'

export interface Complaint {
  id: string
  orderId: string
  requestId: string
  userId: string
  userName: string
  cleanerId: string
  cleanerName: string
  type: 'missing_item' | 'not_clean' | 'damage' | 'other'
  description: string
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'resolved'
  adminNotes?: string
  refundAmount?: number
  createdAt: string
  updatedAt: string
  resolvedAt?: string
}

// Get all complaints from storage
export const getComplaints = (): Complaint[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      return JSON.parse(stored)
    }
    return []
  } catch (error) {
    console.error('Error reading complaints from storage:', error)
    return []
  }
}

// Save complaints to storage
export const setComplaints = (complaints: Complaint[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints))
    window.dispatchEvent(new Event('complaintsUpdated'))
    window.dispatchEvent(new Event('storage'))
  } catch (error) {
    console.error('Error saving complaints to storage:', error)
  }
}

// Add a new complaint
export const addComplaint = (
  complaint: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'status'>
): Complaint => {
  const complaints = getComplaints()
  const newComplaint: Complaint = {
    ...complaint,
    id: `COMP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  const updatedComplaints = [newComplaint, ...complaints]
  setComplaints(updatedComplaints)
  return newComplaint
}

// Get complaint by ID
export const getComplaintById = (id: string): Complaint | null => {
  const complaints = getComplaints()
  return complaints.find(comp => comp.id === id) || null
}

// Update complaint status
export const updateComplaintStatus = (
  complaintId: string,
  status: Complaint['status'],
  adminNotes?: string,
  refundAmount?: number
): void => {
  const complaints = getComplaints()
  const updatedComplaints = complaints.map(comp => {
    if (comp.id === complaintId) {
      return {
        ...comp,
        status,
        adminNotes,
        refundAmount,
        updatedAt: new Date().toISOString(),
        resolvedAt: status === 'resolved' ? new Date().toISOString() : comp.resolvedAt,
      }
    }
    return comp
  })
  setComplaints(updatedComplaints)
}

// Get complaints by user ID
export const getComplaintsByUserId = (userId: string): Complaint[] => {
  const complaints = getComplaints()
  return complaints.filter(comp => comp.userId === userId)
}

// Get complaints by cleaner ID
export const getComplaintsByCleanerId = (cleanerId: string): Complaint[] => {
  const complaints = getComplaints()
  return complaints.filter(comp => comp.cleanerId === cleanerId)
}

// Get pending complaints (for admin)
export const getPendingComplaints = (): Complaint[] => {
  const complaints = getComplaints()
  return complaints.filter(comp => comp.status === 'pending' || comp.status === 'reviewing')
}
