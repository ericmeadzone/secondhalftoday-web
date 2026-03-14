-- Seed data for local development
-- Run after schema.sql and creating a test user

-- Example: Insert sample home projects (replace USER_ID with a real auth user id)
-- insert into public.home_projects (user_id, name, category, due_date, notes)
-- values
--   ('USER_ID', 'Electric bill', 'bill', current_date + interval '7 days', 'Due mid-month'),
--   ('USER_ID', 'HVAC filter change', 'maintenance', current_date + interval '30 days', 'Every 3 months');

-- Example: Insert sample appointments
-- insert into public.appointments (user_id, title, date, time, location)
-- values
--   ('USER_ID', 'Doctor appointment', current_date, '10:00', '123 Main St'),
--   ('USER_ID', 'Dentist', current_date + interval '7 days', '14:30', '456 Oak Ave');
