-- ==========================================
-- FIX SKILL NAMES SQL REPORT
-- Run this in the Supabase SQL Editor!
-- ==========================================

-- This Query will normalize the skill_names in the coding_problems table 
-- by matching them to the programming languages, which matches how the 
-- Python, React, JavaScript, and other tables are formatted.

UPDATE public.coding_problems
SET skill_name = programming_language
WHERE LOWER(skill_name) != LOWER(programming_language);
