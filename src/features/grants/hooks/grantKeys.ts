/**
 * Cheile TanStack Query pentru administrarea granturilor. Lista granturilor folosește
 * `reservationKeys.grants()`, aceeași cheie ca formularul de rezervare, ca soldul să fie unul singur.
 */
export const grantKeys = {
  all: ['grants'] as const,
  members: (grantId: number) => [...grantKeys.all, 'members', grantId] as const,
  coordinators: () => [...grantKeys.all, 'coordinators'] as const,
  userSearch: (text: string) => [...grantKeys.all, 'user-search', text] as const,
};
