import * as fs from 'fs';

const filePath = 'questions/java-beginner.csv';

console.log('🔧 Fixing java-beginner.csv level from "Basic" to "Beginner"...\n');

// Read the file
let content = fs.readFileSync(filePath, 'utf-8');

// Replace "Basic" with "Beginner" in the level column
content = content.replace(/"Java","Basic",/g, '"Java","Beginner",');

// Write back
fs.writeFileSync(filePath, content, 'utf-8');

console.log('✅ Fixed! All "Basic" changed to "Beginner"');
console.log('\nNow run: npm run upload:upsert questions/java-beginner.csv');
