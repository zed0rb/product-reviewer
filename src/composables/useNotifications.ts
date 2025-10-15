import { useUIStore } from '@/stores/notification.store'
import type { NotificationType } from '@/types/notifications'

export function useNotifications() {
  const ui = useUIStore()
  const notify = (type: NotificationType, message: string) => ui.notify({ type, message })
  const success = (message: string) => ui.success(message)
  const error = (message: string) => ui.error(message)
  return { notify, success, error, remove: ui.remove, clearAll: ui.clearAll }
}
