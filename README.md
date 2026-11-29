# Sahan

Sahan AI (chat) iyo Sahan Coding (CLI agent).

## Bilow
```
cp .env.example .env.local   # buuxi keys-ka
npm install
npm run dev
```


## FARIIN phone OTP signup (server-side)

Phone signup sends and verifies 6-digit OTP through the FARIIN Business API (`/api/v1/otp/send` and `/api/v1/otp/verify`) and creates the Supabase Auth phone user only after successful OTP verification. Phone sign-in is also enabled in the auth form.

Set these server-only Vercel environment variables (never use `NEXT_PUBLIC_`): `FARRIIN_API_BASE_URL` (the deployed Business Platform origin), `FARRIIN_API_KEY`, and `FARRIIN_API_SECRET`. The API key must be an appropriate FARIIN key; Live usage may require an approved OTP sender template. Supabase must have Phone Auth enabled, and `SUPABASE_SECRET_KEY` must be configured alongside the Supabase URL. Test keys may be restricted to the provider owner's own number.
