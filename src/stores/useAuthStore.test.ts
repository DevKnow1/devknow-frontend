import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from './useAuthStore';
import type { User } from '../types/api';

const admin: User = { id: 1, fullName: 'Admin', email: 'a@devknow.local', role: 'ADMIN' };
const dev: User = { id: 2, fullName: 'Dev', email: 'd@devknow.local', role: 'USER' };

// hasRole decide qué rutas ve cada rol (RoleGuard): un error aquí expone el panel de administración.
describe('useAuthStore', () => {
  beforeEach(() => useAuthStore.getState().clearSession());

  it('sin sesión no tiene ningún rol', () => {
    expect(useAuthStore.getState().hasRole(['ADMIN'])).toBe(false);
  });

  it('el administrador pasa el filtro de ADMIN', () => {
    useAuthStore.getState().setSession('token', admin);
    expect(useAuthStore.getState().hasRole(['ADMIN'])).toBe(true);
  });

  it('un usuario no administrador no pasa el filtro de ADMIN', () => {
    useAuthStore.getState().setSession('token', dev);
    expect(useAuthStore.getState().hasRole(['ADMIN'])).toBe(false);
  });

  it('cerrar sesión borra token y usuario', () => {
    useAuthStore.getState().setSession('token', admin);
    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState()).toMatchObject({ accessToken: null, user: null });
  });
});
