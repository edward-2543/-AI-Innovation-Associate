// js/data/supabase-config.js
// -----------------------------------------------------------------------
// Fill these two values in after creating a free project at supabase.com:
//   1. Go to supabase.com -> New project (free tier is enough for this demo)
//   2. In your project: Settings (gear icon) -> API
//   3. Copy "Project URL" into SUPABASE_URL below
//   4. Copy the "anon public" key (NOT "service_role") into SUPABASE_ANON_KEY
//   5. In the SQL Editor, run database/schema.sql once to create the tables
//
// It's safe for SUPABASE_ANON_KEY to be visible in this public JS file —
// unlike an Anthropic API key, it's meant to be public. Access is actually
// controlled by the Row Level Security policies defined in schema.sql, not
// by keeping this key secret. Just make sure you only ever use the "anon"
// key here, never the "service_role" key (that one IS secret).
// -----------------------------------------------------------------------

const SUPABASE_URL = 'https://yrlpxdzehqjoyzkcxiww.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ASLytQzU4ZPd19mtdiHbJg_Yp8uWqhf';
