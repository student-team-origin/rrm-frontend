import { z } from 'zod';
import { ROLE_SCOPE, isRole } from '../auth/roles';
import type { ScopedRole } from '../auth/types';
import type { User, UserCreateInput } from './types';

/** Un rând din editorul de roluri. Valorile sunt text, așa cum le dau câmpurile MUI. */
const roleRowSchema = z.object({
  rol: z.string().min(1, 'Alege un rol.'),
  scopId: z.string(),
});

/** Valorile unui rând din editorul de roluri. */
export type RoleRowValues = z.infer<typeof roleRowSchema>;

/** Rândul gol adăugat cu „Adaugă rol”. */
export const EMPTY_ROLE_ROW: RoleRowValues = { rol: '', scopId: '' };

/**
 * Lista de roluri cu scop: cel puțin un rol; grantul sau laboratorul este obligatoriu pentru
 * Coordonator grant și Responsabil laborator; același rol cu același scop nu apare de două ori.
 * Aceleași reguli ca în backend (TO-78), care rămâne sursa validării.
 */
const rolesSchema = z
  .array(roleRowSchema)
  .min(1, 'Alege cel puțin un rol.')
  .superRefine((rows, ctx) => {
    const seen = new Set<string>();
    rows.forEach((row, index) => {
      if (!isRole(row.rol)) {
        return;
      }
      const scope = ROLE_SCOPE[row.rol];
      if (scope !== 'Global' && row.scopId === '') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'scopId'],
          message: scope === 'Grant' ? 'Alege grantul.' : 'Alege laboratorul.',
        });
        return;
      }
      const key = `${row.rol}:${scope === 'Global' ? '' : row.scopId}`;
      if (seen.has(key)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [index, 'rol'],
          message: 'Rolul este deja în listă.',
        });
      }
      seen.add(key);
    });
  });

const nameSchema = z
  .string()
  .trim()
  .min(1, 'Numele este obligatoriu.')
  .max(120, 'Numele poate avea cel mult 120 de caractere.');

/** Schema formularului „Invită utilizator”. */
export const inviteUserSchema = z.object({
  nume: nameSchema,
  email: z
    .string()
    .trim()
    .min(1, 'E-mailul este obligatoriu.')
    .max(160, 'E-mailul poate avea cel mult 160 de caractere.')
    .email('Introdu o adresă de e-mail validă.'),
  roluri: rolesSchema,
});

/** Valorile formularului „Invită utilizator”. */
export type InviteUserFormValues = z.infer<typeof inviteUserSchema>;

/** Schema formularului de editare a numelui. */
export const editUserSchema = z.object({ nume: nameSchema });

/** Valorile formularului de editare a numelui. */
export type EditUserFormValues = z.infer<typeof editUserSchema>;

/** Schema dialogului „Roluri”. */
export const userRolesSchema = z.object({ roluri: rolesSchema });

/** Valorile dialogului „Roluri”. */
export type UserRolesFormValues = z.infer<typeof userRolesSchema>;

/** Verifică dacă un nume de câmp trimis de backend există în formularul dat. */
export function isFormField<T extends z.ZodRawShape>(
  schema: z.ZodObject<T>,
  name: string,
): name is Extract<keyof T, string> {
  return Object.hasOwn(schema.shape, name);
}

/** Valorile inițiale ale formularului „Invită utilizator”: câmpuri goale și un rând de rol. */
export function emptyInviteValues(): InviteUserFormValues {
  return { nume: '', email: '', roluri: [EMPTY_ROLE_ROW] };
}

/** Rândurile editorului, din rolurile utilizatorului (un rând gol dacă nu are niciunul). */
export function toRoleRows(roles: ScopedRole[] | undefined): RoleRowValues[] {
  if (!roles || roles.length === 0) {
    return [EMPTY_ROLE_ROW];
  }
  return roles.map((role) => ({ rol: role.rol, scopId: role.scopId?.toString() ?? '' }));
}

/** Rolurile cu scop trimise la API, din rândurile validate ale editorului. */
export function toScopedRoles(rows: RoleRowValues[]): ScopedRole[] {
  return rows.flatMap((row) => {
    if (!isRole(row.rol)) {
      return [];
    }
    const tipScop = ROLE_SCOPE[row.rol];
    return [{ rol: row.rol, tipScop, scopId: tipScop === 'Global' ? null : Number(row.scopId) }];
  });
}

/** Corpul cererii `POST /users`, din valorile validate ale formularului. */
export function toUserCreateInput(values: InviteUserFormValues): UserCreateInput {
  return { nume: values.nume, email: values.email, roluri: toScopedRoles(values.roluri) };
}

/** Valorile inițiale ale formularului de editare, din utilizator. */
export function toEditUserValues(user: User): EditUserFormValues {
  return { nume: user.nume ?? '' };
}
