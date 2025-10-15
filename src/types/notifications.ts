export type NotificationType = 'success' | 'error'

export interface UINotification {
  id: string
  type: NotificationType
  message: string
  createdAt: number
  autoRemoveAt: number
}