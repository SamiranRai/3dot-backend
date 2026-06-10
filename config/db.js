const { createClient } = require("@supabase/supabase-js");
const { env } = require('./env');

// Standard client — respects RLS
const supabase = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_ANON_KEY,
);

// Admin client — bypasses RLS
const supabaseAdmin = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

module.exports = { supabase, supabaseAdmin };
