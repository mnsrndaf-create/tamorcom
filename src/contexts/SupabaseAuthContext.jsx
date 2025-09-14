import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(undefined);

const ADMIN_EMAIL = 'mnsr.ndaf@gmail.com';

export const AuthProvider = ({ children }) => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminStatus = useCallback((user) => {
    const isAdminUser = user?.email.toLowerCase() === ADMIN_EMAIL;
    setIsAdmin(isAdminUser);
    return isAdminUser;
  }, []);

  useEffect(() => {
    setLoading(true);
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      if (currentUser) {
        checkAdminStatus(currentUser);
      }
      setLoading(false);
    };

    getInitialSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setLoading(true);
        const currentUser = session?.user ?? null;
        setSession(session);
        setUser(currentUser);
        const isAdminUser = checkAdminStatus(currentUser);
        
        if (event === 'SIGNED_IN') {
           toast({ title: 'تم تسجيل الدخول بنجاح!' });
           if (isAdminUser) {
             navigate('/admin-dashboard', { replace: true });
           } else {
             // If a non-admin signs in, log them out immediately.
             supabase.auth.signOut();
             navigate('/', { replace: true });
           }
        } else if (event === 'SIGNED_OUT') {
          setIsAdmin(false);
          toast({ title: 'تم تسجيل الخروج.' });
          navigate('/', { replace: true });
        } else if (event === 'USER_UPDATED') {
           if(currentUser) checkAdminStatus(currentUser);
        }
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [checkAdminStatus, navigate, toast]);

  const signIn = useCallback(async (email, password) => {
    // Only admin can sign in
    if (email.toLowerCase() !== ADMIN_EMAIL) {
         toast({
            variant: "destructive",
            title: "فشل تسجيل الدخول",
            description: "هذا الحساب غير مصرح له بالدخول.",
        });
        return { error: { message: "Unauthorized account." } };
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast({
        variant: "destructive",
        title: "فشل تسجيل الدخول",
        description: error.message || "البريد الإلكتروني أو كلمة المرور غير صحيحة",
      });
      return { error };
    }
    return { error: null };
  }, [toast]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast({
        variant: "destructive",
        title: "فشل تسجيل الخروج",
        description: error.message || "حدث خطأ ما",
      });
    }
  }, [toast]);

  const value = useMemo(() => ({
    user,
    session,
    loading,
    isAdmin,
    signIn,
    signOut,
  }), [user, session, loading, isAdmin, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};