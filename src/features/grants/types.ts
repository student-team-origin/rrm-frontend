import type { components, operations } from '../../api/schema';

/** Un grant de cercetare, cu coordonatorul și soldul de ore (schema `Grant`). */
export type Grant = components['schemas']['Grant'];

/** Corpul cererii `POST /grants` (schema `GrantCreate`). */
export type GrantCreateInput = components['schemas']['GrantCreate'];

/** Corpul cererii `PATCH /grants/{id}` (schema `GrantUpdate`). */
export type GrantUpdateInput = components['schemas']['GrantUpdate'];

/** Un membru al grantului (schema `MembruGrant`). */
export type GrantMember = components['schemas']['MembruGrant'];

/** Corpul cererii `POST /grants/{id}/members`. */
export type AddGrantMemberInput =
  operations['postGrantsByGrantIdMembers']['requestBody']['content']['application/json'];
