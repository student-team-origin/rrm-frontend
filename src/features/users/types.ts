import type { components, operations } from '../../api/schema';

/** Un cont de utilizator, cu rolurile lui cu scop (schema `Utilizator`). */
export type User = components['schemas']['Utilizator'];

/** Parametrii acceptați de `GET /users` (rol, căutare, paginare). */
export type UserListParams = NonNullable<operations['getUsers']['parameters']['query']>;

/** Răspunsul paginat al `GET /users`. */
export type UserPage = operations['getUsers']['responses'][200]['content']['application/json'];

/** Filtrele din bara de filtre a listei de utilizatori (fără paginare). */
export type UserFilters = Pick<UserListParams, 'q' | 'rol'>;

/** Corpul cererii `POST /users` (schema `UtilizatorCreate`). */
export type UserCreateInput = components['schemas']['UtilizatorCreate'];

/** Corpul cererii `PATCH /users/{id}` (schema `UtilizatorUpdate`). */
export type UserUpdateInput = components['schemas']['UtilizatorUpdate'];
