import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { supabase } from './supabase';

export type SessionState = {
  session: Session | null;
  // Доброволците влизат анонимно (точка 2.2), организаторите с имейл и парола.
  isAnonymous: boolean;
  // true, докато сесията се чете от паметта на телефона при старт.
  loading: boolean;
};

// Текущата сесия и ролята. onAuthStateChange връща веднага запазената сесия
// (събитие INITIAL_SESSION), а после всеки вход, изход и опресняване на токена.
export function useSession(): SessionState {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      // Тук само се запазва състоянието: друга заявка към Supabase вътре в
      // този callback може да блокира клиента (предупреждение от документацията).
      setSession(next);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return {
    session,
    isAnonymous: session?.user.is_anonymous ?? false,
    loading,
  };
}

// Регистрация на организатор. Името отива в metadata на потребителя, а тригерът
// handle_new_user в базата сам създава реда в profiles с това име.
// Връща true, ако потребителят е влязъл веднага. Връща false, ако сървърът иска
// първо потвърждение по имейл (в облачния Supabase това е включено по подразбиране).
export async function signUp(email: string, password: string, fullName: string): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName.trim() } },
  });
  if (error) throw error;
  return data.session !== null;
}

// Вход на организатор с имейл и парола.
export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
