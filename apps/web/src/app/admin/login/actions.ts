'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { COOKIE_FAKE_ADMIN, criarClienteAuthServidor, usandoAuthFake } from '@/lib/auth';

export interface EstadoLoginAdmin {
  erro?: string;
}

export async function entrarAdminAction(
  _anterior: EstadoLoginAdmin,
  formData: FormData,
): Promise<EstadoLoginAdmin> {
  const email = String(formData.get('email') ?? '').trim();
  const senha = String(formData.get('senha') ?? '');

  if (!email || !senha) {
    return { erro: 'Informe e-mail e senha.' };
  }

  if (usandoAuthFake()) {
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_FAKE_ADMIN, email, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    });
    redirect('/admin');
  }

  const supabase = await criarClienteAuthServidor();
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) {
    return { erro: 'E-mail ou senha inválidos.' };
  }

  redirect('/admin');
}

export async function sairAdminAction(): Promise<void> {
  if (usandoAuthFake()) {
    const cookieStore = await cookies();
    cookieStore.delete(COOKIE_FAKE_ADMIN);
    redirect('/admin/login');
  }

  const supabase = await criarClienteAuthServidor();
  await supabase.auth.signOut();
  redirect('/admin/login');
}
