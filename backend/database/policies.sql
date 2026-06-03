-- ========================================================
-- COMPREHENSIVE RLS POLICIES FOR DEVELOPMENT
-- ========================================================
-- Since the backend uses the public SUPABASE_KEY to perform 
-- database operations on behalf of users, we need to allow 
-- full access (USING true) for all tables. The actual security 
-- and role verification is handled in your FastAPI backend.

-- 1. Drop existing policies (to prevent duplicates)
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Staff can manage profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can manage profiles" ON public.profiles;

DROP POLICY IF EXISTS "Events are viewable by everyone" ON public.events;
DROP POLICY IF EXISTS "Admins/Teachers can manage events" ON public.events;

DROP POLICY IF EXISTS "Users can view their own registrations" ON public.registrations;
DROP POLICY IF EXISTS "Users can register for events" ON public.registrations;
DROP POLICY IF EXISTS "Users can cancel their registrations" ON public.registrations;

DROP POLICY IF EXISTS "Attendance is viewable by authorized personnel" ON public.attendance;
DROP POLICY IF EXISTS "Staff can mark attendance" ON public.attendance;

DROP POLICY IF EXISTS "Assignments are viewable by staff" ON public.assignments;
DROP POLICY IF EXISTS "Staff can manage assignments" ON public.assignments;

-- 2. Ensure RLS is enabled
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- 3. Create fully permissive policies for development
CREATE POLICY "Allow all operations on profiles" ON public.profiles FOR ALL USING (true);
CREATE POLICY "Allow all operations on events" ON public.events FOR ALL USING (true);
CREATE POLICY "Allow all operations on registrations" ON public.registrations FOR ALL USING (true);
CREATE POLICY "Allow all operations on attendance" ON public.attendance FOR ALL USING (true);
CREATE POLICY "Allow all operations on assignments" ON public.assignments FOR ALL USING (true);

-- Refresh PostgREST schema cache just in case
NOTIFY pgrst, 'reload schema';
