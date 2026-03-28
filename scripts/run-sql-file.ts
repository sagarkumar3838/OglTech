import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { join } from 'path';

// Load environment variables
const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSqlFile(filename: string) {
  try {
    console.log(`Running SQL file: ${filename}`);
    
    // Read the SQL file
    const sqlPath = join(process.cwd(), '..', filename);
    const sqlContent = readFileSync(sqlPath, 'utf-8');
    
    // Split into individual statements (basic splitting)
    const statements = sqlContent
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt && !stmt.startsWith('--') && stmt !== '');
    
    console.log(`Found ${statements.length} SQL statements`);
    
    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      
      if (statement.toLowerCase().includes('select') && 
          (statement.includes('result') || statement.includes('complete'))) {
        // Skip result/status messages
        continue;
      }
      
      try {
        console.log(`Executing statement ${i + 1}/${statements.length}...`);
        const { error } = await supabase.rpc('exec_sql', { sql_query: statement });
        
        if (error) {
          console.error(`Error in statement ${i + 1}:`, error.message);
          // Continue with next statement instead of failing completely
        } else {
          console.log(`✓ Statement ${i + 1} executed successfully`);
        }
      } catch (err) {
        console.error(`Error executing statement ${i + 1}:`, err);
      }
    }
    
    console.log('✅ SQL file execution completed');
    
  } catch (error) {
    console.error('Error running SQL file:', error);
    process.exit(1);
  }
}

// Get filename from command line arguments
const filename = process.argv[2];
if (!filename) {
  console.error('Usage: npm run sql <filename>');
  process.exit(1);
}

runSqlFile(filename);