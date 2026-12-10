import { inviteUserSchema, toRoleRows, toScopedRoles, userRolesSchema } from './schemas';

describe('schemele de utilizator', () => {
  it('transformă rândurile editorului în roluri cu scop pentru API', () => {
    expect(
      toScopedRoles([
        { rol: 'Student', scopId: '' },
        { rol: 'ResponsabilLaborator', scopId: '2' },
        { rol: 'CoordonatorGrant', scopId: '7' },
      ]),
    ).toEqual([
      { rol: 'Student', tipScop: 'Global', scopId: null },
      { rol: 'ResponsabilLaborator', tipScop: 'Laborator', scopId: 2 },
      { rol: 'CoordonatorGrant', tipScop: 'Grant', scopId: 7 },
    ]);
  });

  it('pornește cu un rând gol pentru un utilizator fără roluri', () => {
    expect(toRoleRows(undefined)).toEqual([{ rol: '', scopId: '' }]);
    expect(toRoleRows([{ rol: 'CoordonatorGrant', tipScop: 'Grant', scopId: 3 }])).toEqual([
      { rol: 'CoordonatorGrant', scopId: '3' },
    ]);
  });

  it('cere grantul pentru Coordonator grant și respinge dublurile', () => {
    const missingGrant = userRolesSchema.safeParse({
      roluri: [{ rol: 'CoordonatorGrant', scopId: '' }],
    });
    expect(missingGrant.error?.issues[0]?.message).toBe('Alege grantul.');

    const duplicate = userRolesSchema.safeParse({
      roluri: [
        { rol: 'Student', scopId: '' },
        { rol: 'Student', scopId: '' },
      ],
    });
    expect(duplicate.error?.issues[0]?.message).toBe('Rolul este deja în listă.');

    const sameRoleOtherLab = userRolesSchema.safeParse({
      roluri: [
        { rol: 'ResponsabilLaborator', scopId: '2' },
        { rol: 'ResponsabilLaborator', scopId: '4' },
      ],
    });
    expect(sameRoleOtherLab.success).toBe(true);
  });

  it('validează e-mailul după eliminarea spațiilor', () => {
    const parsed = inviteUserSchema.safeParse({
      nume: ' Ioana ',
      email: '  ioana@usv.ro ',
      roluri: [{ rol: 'Student', scopId: '' }],
    });
    expect(parsed.data).toEqual({
      nume: 'Ioana',
      email: 'ioana@usv.ro',
      roluri: [{ rol: 'Student', scopId: '' }],
    });
    expect(
      inviteUserSchema.safeParse({ ...parsed.data, email: 'ioana' }).error?.issues[0]?.message,
    ).toBe('Introdu o adresă de e-mail validă.');
  });
});
