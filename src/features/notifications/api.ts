import { apiClient } from '../../api/client';
import type { components } from '../../api/schema';

export type Notification = components['schemas']['Notificare'];

/** Încarcă notificările utilizatorului autentificat. */
export async function getNotifications(): Promise<Notification[]> {
  const { data } = await apiClient.get<Notification[]>('/notifications');
  return data;
}

/** Marchează o notificare proprie ca citită. */
export async function markNotificationRead(id: number): Promise<void> {
  await apiClient.patch(`/notifications/${id}/read`);
}

/** Marchează notificările utilizatorului curent ca citite. */
export async function markAllNotificationsRead(): Promise<void> {
  await apiClient.post('/notifications/read-all');
}
