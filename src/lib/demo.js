// One-click demo logins for presenting on localhost.
// Only active on the dev server (import.meta.env.DEV) AND when the credentials are set in .env.local,
// so production builds never contain demo passwords. Use dedicated demo accounts, not personal ones.
const env = import.meta.env

export const DEMO = import.meta.env.DEV
  ? {
      citizen: env.VITE_DEMO_CITIZEN_EMAIL && env.VITE_DEMO_CITIZEN_PASSWORD
        ? { email: env.VITE_DEMO_CITIZEN_EMAIL, password: env.VITE_DEMO_CITIZEN_PASSWORD } : null,
      admin: env.VITE_DEMO_ADMIN_EMAIL && env.VITE_DEMO_ADMIN_PASSWORD
        ? { email: env.VITE_DEMO_ADMIN_EMAIL, password: env.VITE_DEMO_ADMIN_PASSWORD } : null,
    }
  : { citizen: null, admin: null }
