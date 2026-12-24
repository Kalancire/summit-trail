import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { getSettings } from './store'
import { sfx } from './sfx'

// Phone notifications (free, local: no server, no keys). Only shown when the app is in the background, since the app already shows its own banners.
let nid = 1, ready = false
export async function askNotify() {
  if (ready || getSettings().notif === false) return
  try {
    if (Capacitor.isNativePlatform()) {
      await LocalNotifications.requestPermissions()
      await LocalNotifications.createChannel({ id: 'alerts', name: 'Safety alerts', importance: 5, vibration: true, visibility: 1 })
      await LocalNotifications.createChannel({ id: 'progress', name: 'Progress and awards', importance: 3 })
    } else if ('Notification' in window && Notification.permission === 'default') await Notification.requestPermission()
    ready = true
  } catch { /* permission refused */ }
}
export async function notify(title: string, body: string, channel: 'alerts' | 'progress' = 'progress', force = false) {
  if (getSettings().notif === false || (!force && !document.hidden)) return
  try {
    if (Capacitor.isNativePlatform()) await LocalNotifications.schedule({ notifications: [{ id: nid++, title, body, channelId: channel }] })
    else if ('Notification' in window && Notification.permission === 'granted') new Notification(title, { body })
  } catch { /* ignore */ }
}
export const testNotify = () => { sfx('notify'); void askNotify().then(() => notify('Summit Trail', 'Notifications are working.', 'progress', true)) }
