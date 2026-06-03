-- 1. PROFILES TABLE
-- Extends Supabase Auth users with roles and status
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
    full_name TEXT,
    roll_number TEXT,
    email TEXT UNIQUE NOT NULL,
    role TEXT CHECK (role IN ('STUDENT', 'TEACHER', 'VOLUNTEER', 'ADMIN')) DEFAULT 'STUDENT',
    course TEXT, -- Department/Course
    status TEXT CHECK (status IN ('VERIFIED', 'PENDING', 'BANNED')) DEFAULT 'PENDING',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT NOT NULL,
  status TEXT DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'VERIFIED', 'UNVERIFIED', 'COMPLETED')),
  organizer_id UUID REFERENCES public.profiles(id),
  category TEXT DEFAULT 'Event',
  accent TEXT DEFAULT 'cyan',
  type TEXT DEFAULT 'Free',
  seats INTEGER DEFAULT 100,
  speaker TEXT DEFAULT 'TBD',
  credits INTEGER DEFAULT 2,
  image TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. REGISTRATIONS TABLE (Tickets)
CREATE TABLE IF NOT EXISTS public.registrations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    status TEXT CHECK (status IN ('REGISTERED', 'CANCELLED')) DEFAULT 'REGISTERED',
    registered_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(event_id, user_id)
);

-- 4. ATTENDANCE TABLE
CREATE TABLE IF NOT EXISTS public.attendance (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    marked_by_id UUID REFERENCES public.profiles(id),
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    status TEXT CHECK (status IN ('PRESENT', 'ABSENT')) DEFAULT 'PRESENT'
);

-- 5. ASSIGNMENTS TABLE
-- Stores volunteer duty assignments and event head appointments.
CREATE TABLE IF NOT EXISTS public.assignments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID REFERENCES public.events(id) ON DELETE SET NULL,
    event_name TEXT NOT NULL,
    assignment_type TEXT CHECK (assignment_type IN ('VOLUNTEER_TASK', 'EVENT_HEAD')) DEFAULT 'VOLUNTEER_TASK',
    assignee_name TEXT NOT NULL,
    assignee_email TEXT,
    course TEXT,
    role TEXT,
    task TEXT,
    status TEXT CHECK (status IN ('ACTIVE', 'COMPLETED', 'REMOVED')) DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. POLICIES & SECURITY
-- Enable Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;

-- 1. PROFILES POLICIES
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles
    FOR SELECT USING (true);

CREATE POLICY "Users can insert their own profile" ON public.profiles
    FOR INSERT WITH CHECK (true); -- Usually handled by service_role, but for anon/authenticated:

CREATE POLICY "Users can update their own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- 2. EVENTS POLICIES
CREATE POLICY "Events are viewable by everyone" ON public.events
    FOR SELECT USING (true);

CREATE POLICY "Admins/Teachers can manage events" ON public.events
    FOR ALL USING (true); -- Simplified for dev; should check role in production

-- 3. REGISTRATIONS POLICIES
CREATE POLICY "Users can view their own registrations" ON public.registrations
    FOR SELECT USING (true); -- Simplified for viewing

CREATE POLICY "Users can register for events" ON public.registrations
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Users can cancel their registrations" ON public.registrations
    FOR DELETE USING (true);

-- 4. ATTENDANCE POLICIES
CREATE POLICY "Attendance is viewable by authorized personnel" ON public.attendance
    FOR SELECT USING (true);

CREATE POLICY "Staff can mark attendance" ON public.attendance
    FOR INSERT WITH CHECK (true);

-- 5. ASSIGNMENTS POLICIES
CREATE POLICY "Assignments are viewable by staff" ON public.assignments
    FOR SELECT USING (true);

CREATE POLICY "Staff can manage assignments" ON public.assignments
    FOR ALL USING (true);

-- NOTE: If you encounter "column not found" errors in PostgREST, 
-- run the following in Supabase SQL Editor to refresh the schema cache:
-- NOTIFY pgrst, 'reload schema';
