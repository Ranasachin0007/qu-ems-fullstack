-- SEED DATA SCRIPT
-- This script populates your database with sample data for testing.
-- Run this in the Supabase SQL Editor.

-- 1. Create a few Sample Events
INSERT INTO public.events (title, description, date, location, status)
VALUES 
('AI & Machine Learning Workshop', 'A deep dive into neural networks and future tech.', NOW() + INTERVAL '2 days', 'Tech Lab 1', 'VERIFIED'),
('Annual Cultural Fest 2026', 'A night of music, dance, and cultural exchange.', NOW() + INTERVAL '5 days', 'Campus Grounds', 'VERIFIED'),
('Hackathon: Cyber Security', '24-hour intense coding challenge on network security.', NOW() + INTERVAL '10 days', 'IT Block - Room 402', 'PENDING'),
('Guest Lecture: Career in Fintech', 'Understanding the evolution of digital payments.', NOW() + INTERVAL '3 days', 'Main Auditorium', 'VERIFIED');

-- Note: To seed Profiles, Registrations, or Attendance, you need valid User UUIDs 
-- from the auth.users table. 

-- 2. Sample Assignments
-- Replace event_id and user fields with real UUIDs after seeding events/profiles.
INSERT INTO public.assignments (event_name, assignment_type, assignee_name, assignee_email, course, role, task, status)
VALUES
('AI & Machine Learning Workshop', 'VOLUNTEER_TASK', 'Ansh Kumar', 'ansh.kumar@college.edu', 'BCA', NULL, 'Manage Registration Desk & ID Distribution', 'ACTIVE'),
('Annual Cultural Fest 2026', 'EVENT_HEAD', 'Kritika Sharma', 'kritika.s@college.edu', 'BTech CSE', 'Full Event Management & Coordination', NULL, 'ACTIVE');

-- You can view your seeded events using:
-- SELECT * FROM public.events;
