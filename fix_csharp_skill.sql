-- ==================================================
-- FIX C# SKILL NAMES IN CODING_PROBLEMS
-- Run this in your Supabase SQL Editor
-- ==================================================

-- We are updating all C#-related coding problems
-- to have the uniform skill_name 'c#' so that they
-- map perfectly to the practice_questions tracking logic.

UPDATE public.coding_problems
SET skill_name = 'c#'
WHERE LOWER(programming_language) = 'c#' 
   OR LOWER(skill_name) IN ('arrays/loops', 'math/loops', 'linq', 'strings', 'basic arithmetic', 'structs/arithmetic', 'basic logic', 'collections/linq', 'collections', 'arithmetic', 'arithmetic/logic', 'oop', 'generics', 'nullable types', 'algorithms', 'logic', 'math', 'basics', 'oop/operator overloading', 'oop/conversions', 'oop/inheritance', 'oop/polymorphism', 'delegates', 'generics/oop', 'linq/generics', 'generics/constraints', 'attributes', 'reflection', 'delegates/collections', 'control flow/yield', 'linq/strings', 'linq/query syntax', 'logic/exceptions', 'strings/logic', 'file io', 'general knowledge', 'syntax', 'math/strings', 'types', 'testing', 'oop/logic', 'oop/interfaces', 'recursion', 'async/await', 'error handling', 'exceptions');

-- Verify the update
SELECT skill_name, COUNT(*) 
FROM public.coding_problems 
WHERE LOWER(programming_language) = 'c#'
GROUP BY skill_name;
