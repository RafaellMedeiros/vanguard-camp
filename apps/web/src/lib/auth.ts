import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export const COOKIE_FAKE_ADMIN = 'vanguard_fake_admin';

export function usandoAuthFake(): boolean {
  return process.env.VANGUARD_USAR_FAKES === 'true';
}

export async function criarClienteAuthServidor() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) {
    throw new Error(
      'Variáveis NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY são obrigatórias para autenticação admin.',
    );
  }

  const cookieStore = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesParaGravar) {
        try {
          for (const { name, value, options } of cookiesParaGravar) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components não podem gravar cookies; o middleware renova a sessão.
        }
      },
    },
  });
}

export async function obterAdminAutenticado(): Promise<{ email: string } | null> {
  if (usandoAuthFake()) {
    const cookieStore = await cookies();
    const email = cookieStore.get(COOKIE_FAKE_ADMIN)?.value;
    return email ? { email } : null;
  }

  const supabase = await criarClienteAuthServidor();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return null;
  return { email: user.email };
}

export async function exigirAdmin(): Promise<{ email: string }> {
  const admin = await obterAdminAutenticado();
  if (!admin) redirect('/admin/login');
  return admin;
}
