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
  supabaseUrl: "https://caildosmenxssvvqquzh.supabase.co",      // e.g. "https://abcdefgh.supabase.co"
  supabaseAnonKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhaWxkb3NtZW54c3N2dnFxdXpoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY3NTg1NjksImV4cCI6MjExMjMzNDU2OX0.IrJ1T0NsvKs_vB12xAifWOX3pg2THaIRvZUkUOVCC4A"   // the long "anon public" key
};
