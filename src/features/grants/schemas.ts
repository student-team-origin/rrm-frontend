import { z } from 'zod';
import type { Grant, GrantCreateInput, GrantUpdateInput } from './types';

/** Ore cu cel mult 5 cifre întregi și 2 zecimale (ca `NUMERIC(7,2)` din backend). */
const HOURS_PATTERN = /^\d{1,5}([.,]\d{1,2})?$/;

const grantFieldsSchema = z.object({
  cod: z
    .string()
    .trim()
    .min(1, 'Codul este obligatoriu.')
    .max(40, 'Codul poate avea cel mult 40 de caractere.'),
  coordonatorId: z.string().min(1, 'Alege coordonatorul.'),
  oreAlocate: z
    .string()
    .trim()
    .min(1, 'Orele alocate sunt obligatorii.')
    .regex(HOURS_PATTERN, 'Introdu un număr de ore, cu cel mult două zecimale.'),
  dataStart: z.string().min(1, 'Alege data de început.'),
  dataSfarsit: z.string().min(1, 'Alege data de sfârșit.'),
});

/**
 * Schema formularului „Grant nou” / editare. Câmpurile sunt text, așa cum le dau câmpurile MUI;
 * conversia la tipurile API se face în {@link toGrantCreateInput} și {@link toGrantUpdateInput}.
 */
export const grantFormSchema = grantFieldsSchema.refine(
  (values) => !values.dataStart || !values.dataSfarsit || values.dataSfarsit >= values.dataStart,
  { path: ['dataSfarsit'], message: 'Data de sfârșit nu poate fi înainte de data de început.' },
);

/** Valorile formularului de grant. */
export type GrantFormValues = z.infer<typeof grantFormSchema>;

/** Verifică dacă un nume de câmp trimis de backend există în formular. */
export function isGrantFormField(name: string): name is keyof GrantFormValues {
  return Object.hasOwn(grantFieldsSchema.shape, name);
}

/** Valorile inițiale: goale pentru un grant nou, precompletate pentru editare. */
export function toGrantFormValues(grant?: Grant): GrantFormValues {
  return {
    cod: grant?.cod ?? '',
    coordonatorId: grant?.coordonatorId?.toString() ?? '',
    oreAlocate: grant?.oreAlocate?.toString() ?? '',
    dataStart: grant?.dataStart ?? '',
    dataSfarsit: grant?.dataSfarsit ?? '',
  };
}

function hours(value: string): number {
  return Number(value.replace(',', '.'));
}

/** Corpul cererii `POST /grants`, din valorile validate. */
export function toGrantCreateInput(values: GrantFormValues): GrantCreateInput {
  return {
    cod: values.cod,
    coordonatorId: Number(values.coordonatorId),
    oreAlocate: hours(values.oreAlocate),
    dataStart: values.dataStart,
    dataSfarsit: values.dataSfarsit,
  };
}

/** Corpul cererii `PATCH /grants/{id}`: doar câmpurile care se pot schimba. */
export function toGrantUpdateInput(values: GrantFormValues): GrantUpdateInput {
  return {
    coordonatorId: Number(values.coordonatorId),
    oreAlocate: hours(values.oreAlocate),
    dataSfarsit: values.dataSfarsit,
  };
}
