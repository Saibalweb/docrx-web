import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { supabase } from '@/lib/supabase';
import { login, logout, addUserInfo, setInitialized } from '@/store/authSlice';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        dispatch(login(session.user));  // login also sets initialized: true
        const { data: profile } = await supabase
          .from("doctor")
          .select("*")
          .eq("supabase_id", session.user.id)
          .maybeSingle();
        if (profile) {
          dispatch(addUserInfo(profile));
        }
      } else {
        // No session — still mark auth as initialized so routes stop showing spinner
        dispatch(setInitialized());
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
          dispatch(login(session.user));
          const { data: profile } = await supabase
            .from("doctor")
            .select("*")
            .eq("supabase_id", session.user.id)
            .maybeSingle();
          if (profile) {
            dispatch(addUserInfo(profile));
          }
        } else if (event === 'SIGNED_OUT') {
          dispatch(logout());
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [dispatch]);

  return <>{children}</>;
};