import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from './api';

/** Cache separat pe utilizator. Reîmprospătarea la deschidere respectă expirarea prin inactivitate. */
export function useNotifications(userId: number) {
  const client = useQueryClient();
  const key = ['notifications', userId] as const;
  const query = useQuery({ queryKey: key, queryFn: getNotifications });
  const update = useMutation({
    mutationFn: (id: number | 'all') =>
      id === 'all' ? markAllNotificationsRead() : markNotificationRead(id),
    onSuccess: () => client.invalidateQueries({ queryKey: key }),
  });
  return { query, update };
}
