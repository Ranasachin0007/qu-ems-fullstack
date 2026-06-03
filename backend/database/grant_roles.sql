-- ========================================================
-- GRANT ADMIN & TEACHER ROLES SCRIPT
-- ========================================================

-- --------------------------------------------------------
-- OPTION 1: UPDATE EXISTING ACCOUNTS
-- (Recommended: Have the users sign up normally first via the /register page, then run this)
-- --------------------------------------------------------

-- Grant Admin Role
UPDATE public.profiles 
SET role = 'ADMIN', status = 'VERIFIED' 
WHERE email = 'your_admin_email@example.com';

-- Grant Teacher Role
UPDATE public.profiles 
SET role = 'TEACHER', status = 'VERIFIED' 
WHERE email = 'your_teacher_email@example.com';


-- --------------------------------------------------------
-- OPTION 2: INSERT NEW PROFILES MANUALLY
-- (Note: You MUST first create these users in the Supabase 
-- Authentication panel to get their true UUIDs. Replace 
-- 'PASTE_UUID_HERE' with their actual auth.users ID)
-- --------------------------------------------------------

-- INSERT INTO public.profiles (id, full_name, roll_number, email, role, course, status)
-- VALUES
-- -- Admin Profile
-- ('PASTE_UUID_HERE', 'System Admin', NULL, 'admin@college.edu', 'ADMIN', 'Administration', 'VERIFIED'),

-- -- Teacher Profile
-- ('PASTE_UUID_HERE', 'Jane Smith', 'EMP-101', 'teacher@college.edu', 'TEACHER', 'Computer Science', 'VERIFIED');
