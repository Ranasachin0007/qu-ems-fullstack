-- VIEW ALL DATA SCRIPT
-- This script selects all records from each table in the QU-EMS database.
-- Run this in the Supabase SQL Editor to inspect your current data.

-- 1. View all user profiles
SELECT * FROM public.profiles;

-- 2. View all events
SELECT * FROM public.events;

-- 3. View all event registrations
SELECT * FROM public.registrations;

-- 4. View all attendance records
SELECT * FROM public.attendance;

-- Optional: Joined view of registrations with User Names and Event Titles
-- SELECT 
--     r.id, 
--     p.full_name, 
--     e.title as event_title, 
--     r.status, 
--     r.registered_at
-- FROM public.registrations r
-- JOIN public.profiles p ON r.user_id = p.id
-- JOIN public.events e ON r.event_id = e.id;
