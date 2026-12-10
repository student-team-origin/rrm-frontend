import { apiClient } from '../../api/client';
import type {
  AddGrantMemberInput,
  Grant,
  GrantCreateInput,
  GrantMember,
  GrantUpdateInput,
} from './types';

/** `POST /grants`: creează un grant; coordonatorul ales primește rolul pe grant (Administrator). */
export async function createGrant(input: GrantCreateInput): Promise<Grant> {
  const { data } = await apiClient.post<Grant>('/grants', input);
  return data;
}

/**
 * `PATCH /grants/{id}`: schimbă coordonatorul, orele alocate sau data de sfârșit (Administrator).
 * Răspunde 422 dacă orele alocate ar fi sub cele consumate.
 */
export async function updateGrant(id: number, input: GrantUpdateInput): Promise<Grant> {
  const { data } = await apiClient.patch<Grant>(`/grants/${id}`, input);
  return data;
}

/** `GET /grants/{id}/members`: membrii grantului (Coordonatorul grantului sau Administratorul). */
export async function getGrantMembers(grantId: number): Promise<GrantMember[]> {
  const { data } = await apiClient.get<GrantMember[]>(`/grants/${grantId}/members`);
  return data;
}

/** `POST /grants/{id}/members`: adaugă un membru; 409 dacă e deja membru. */
export async function addGrantMember(
  grantId: number,
  input: AddGrantMemberInput,
): Promise<GrantMember> {
  const { data } = await apiClient.post<GrantMember>(`/grants/${grantId}/members`, input);
  return data;
}

/** `DELETE /grants/{id}/members/{userId}`: elimină membrul; rezervările lui rămân. */
export async function removeGrantMember(grantId: number, userId: number): Promise<void> {
  await apiClient.delete(`/grants/${grantId}/members/${userId}`);
}
