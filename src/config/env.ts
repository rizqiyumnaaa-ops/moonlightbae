const trimEnv = (value: string | undefined): string => (value ?? '').trim();

export const ENV = {
  supabaseUrl: trimEnv(import.meta.env.VITE_SUPABASE_URL),
  supabaseAnonKey: trimEnv(import.meta.env.VITE_SUPABASE_ANON_KEY),
  appUrl: trimEnv(import.meta.env.VITE_APP_URL),
} as const;

export const isSupabaseConfigured = (): boolean => {
  return (
    Boolean(ENV.supabaseUrl) &&
    Boolean(ENV.supabaseAnonKey) &&
    !ENV.supabaseUrl.includes('your-project-ref') &&
    !ENV.supabaseAnonKey.includes('your-supabase-anon')
  );
};

export const getPublicAppUrl = (): string => {
  if (ENV.appUrl) return ENV.appUrl.replace(/\/$/, '');
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
};
