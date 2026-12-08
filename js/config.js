/*
  Supabase connection (see README → "Admin and forms setup").
  Paste the two values from Supabase → Project Settings → API.
  The "anon public" key is meant to be public; the database security rules
  in supabase/setup.sql decide what visitors can do. NEVER paste the
  "service_role" key here.

  While these are empty, the site shows the content in data/site-data.js
  and the forms show a "not connected yet" note.
*/
window.FIREBIRDS_CONFIG = {
  supabaseUrl: "",      // e.g. "https://abcdefgh.supabase.co"
  supabaseAnonKey: ""   // the long "anon public" key
};
