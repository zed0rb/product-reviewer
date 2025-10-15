import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { UINotification, NotificationType } from '@/types/notifications'

const NOTIFICATION_INTERVAL_MS = 5000

type Key = { type: NotificationType; message: string }

function isDuplicate(list: UINotification[], input: Key): boolean {
  return list.some(n => n.message === input.message)
}

function nextAutoRemoveAt(now: number, lastRemovalAt: number | null, stepMs: number): number {
  const base = lastRemovalAt && lastRemovalAt > now ? lastRemovalAt : now
  return base + stepMs
}

export const useUIStore = defineStore('ui', () => {
  const notifications = ref<UINotification[]>([])
  const lastRemovalAt = ref<number | null>(null)
  const idCounter = ref(0)

  function notify(input: Key) {
    if (isDuplicate(notifications.value, input)) return

    const now = Date.now()
    const autoRemoveAt = nextAutoRemoveAt(now, lastRemovalAt.value, NOTIFICATION_INTERVAL_MS)

    const note: UINotification = {
      id: `n_${++idCounter.value}`,
      type: input.type,
      message: input.message,
      createdAt: now,
      autoRemoveAt,
    }

    notifications.value.push(note)

    const delay = Math.max(0, autoRemoveAt - Date.now())
    setTimeout(() => remove(note.id), delay)
  }

  const success = (message: string) => notify({ type: 'success', message })
  const error = (message: string) => notify({ type: 'error', message })

  function remove(id: string) {
    const i = notifications.value.findIndex(n => n.id === id)
    if (i === -1) return
    notifications.value.splice(i, 1)
    lastRemovalAt.value = Date.now()
  }

  function clearAll() {
    notifications.value = []
    lastRemovalAt.value = Date.now()
  }

  return {
    notifications,
    lastRemovalAt,
    idCounter,
    notify,
    success,
    error,
    remove,
    clearAll,
  }
})
