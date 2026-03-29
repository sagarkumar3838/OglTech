require('dotenv').config({ path: '../.env' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

async function getSkills() {
    console.log("URL:", process.env.VITE_SUPABASE_URL);
    if (!process.env.VITE_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        console.error("Missing credentials!"); return;
    }
    const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
    
    // Get all skills with pagination
    let pqSkills = new Set();
    let hasMore = true;
    let max = 0;
    while(hasMore) {
        const { data, error } = await supabase.from('practice_questions').select('skill').range(max, max + 999);
        if (error || !data.length) hasMore = false;
        else {
            data.forEach(d => { if(d.skill) pqSkills.add(d.skill.toLowerCase()); });
            max += 1000;
        }
    }

    let cpSkills = new Set();
    hasMore = true; max = 0;
    while(hasMore) {
        const { data, error } = await supabase.from('coding_problems').select('skill_name').range(max, max + 999);
        if (error || !data.length) hasMore = false;
        else {
            data.forEach(d => { if(d.skill_name) cpSkills.add(d.skill_name.toLowerCase()); });
            max += 1000;
        }
    }

    const missing = [...pqSkills].filter(s => !cpSkills.has(s));
    console.log(`Missing unique skills (${missing.length}):`, missing.join(', '));
    fs.writeFileSync('exact_missing_skills.json', JSON.stringify(missing, null, 2));
}

getSkills();
