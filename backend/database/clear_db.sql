-- CLEAR DATABASE SCRIPT
-- This script removes all tables and policies created for QU-EMS.
-- Run this in the Supabase SQL Editor to reset your database.

-- Drop Policies (Optional but good for cleanliness)
DROP POLICY IF EXISTS "Public events are viewable by everyone" ON public.events;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own registrations" ON public.registrations;

-- Drop Tables in order of dependencies (Foreign Keys)
DROP TABLE IF EXISTS public.attendance CASCADE;
DROP TABLE IF EXISTS public.registrations CASCADE;
DROP TABLE IF EXISTS public.events CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- Note: This does NOT delete users from Supabase Auth.
-- To clear Auth users, you must do so manually in the Supabase Dashboard
-- under Authentication > Users.
