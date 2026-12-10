import { apiClient } from '../../api/client';
import type { ScopedRole } from '../auth/types';
import type { User, UserCreateInput, UserListParams, UserPage, UserUpdateInput } from './types';

/** `GET /users`: o pagină de utilizatori, filtrată după rol și text (nume sau e-mail). */
export async function getUsers(params: UserListParams): Promise<UserPage> {
  const { data } = await apiClient.get<UserPage>('/users', { params });
  return data;
}

/** `POST /users`: creează contul și trimite invitația pe e-mail. */
export async function inviteUser(input: UserCreateInput): Promise<User> {
  const { data } = await apiClient.post<User>('/users', input);
  return data;
}

/** `PATCH /users/{id}`: schimbă numele sau activează / dezactivează contul. */
export async function updateUser(id: number, input: UserUpdateInput): Promise<User> {
  const { data } = await apiClient.patch<User>(`/users/${id}`, input);
  return data;
}

/** `PUT /users/{id}/roles`: înlocuiește toate rolurile cu scop ale utilizatorului. */
export async function replaceUserRoles(id: number, roles: ScopedRole[]): Promise<ScopedRole[]> {
  const { data } = await apiClient.put<ScopedRole[]>(`/users/${id}/roles`, roles);
  return data;
}
