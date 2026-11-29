/** "Continue with Google" — a plain link to the OAuth start route. */
export function GoogleButton({ label = "כניסה עם Google" }: { label?: string }) {
  return (
    <a href="/api/auth/google/start" className="btn3d btn-ghost w-full">
      <svg width="22" height="22" viewBox="0 0 48 48" aria-hidden>
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.500 5.400 2.600 13.200l7.800 6.100C12.300 13.600 17.700 9.500 24 9.500z" />
        <path fill="#4285F4" d="M46.500 24.500c0-1.600-.100-3.100-.400-4.500H24v9h12.700c-.600 3-2.200 5.500-4.700 7.200l7.300 5.700c4.300-4 7.200-9.900 7.200-17.400z" />
        <path fill="#FBBC05" d="M10.400 28.700c-.500-1.500-.800-3.100-.800-4.700s.300-3.200.800-4.700l-7.800-6.100C.900 16.500 0 20.100 0 24s.900 7.500 2.600 10.800l7.800-6.100z" />
        <path fill="#34A853" d="M24 48c6.200 0 11.500-2 15.300-5.500l-7.300-5.700c-2 1.400-4.700 2.200-8 2.200-6.300 0-11.700-4.100-13.600-9.800l-7.800 6.100C6.500 42.600 14.600 48 24 48z" />
      </svg>
      {label}
    </a>
  );
}

export function OrDivider() {
  return (
    <div className="my-4 flex items-center gap-3 text-sm text-ink/45">
      <span className="h-px flex-1 bg-grape-200" />או<span className="h-px flex-1 bg-grape-200" />
    </div>
  );
}
