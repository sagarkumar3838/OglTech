import * as fs from 'fs';
import * as path from 'path';

const outputDir = path.join(process.cwd(), 'questions-fixed');

console.log('='.repeat(50));
console.log('Jest CSV Files Verification');
console.log('='.repeat(50));

const jestFiles = ['jest-beginner.csv', 'jest-intermediate.csv', 'jest-advanced.csv'];

jestFiles.forEach(fileName => {
  const filePath = path.join(outputDir, fileName);
  
  if (!fs.existsSync(filePath)) {
    console.log(`❌ ${fileName}: File not found`);
    return;
  }
  
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) {
      console.log(`❌ ${fileName}: Empty file`);
      return;
    }
    
    // Check header
    const header = lines[0];
    const headerCols = header.split(',').length;
    
    // Check data lines
    let validLines = 0;
    let invalidLines = 0;
    
    for (let i = 1; i < Math.min(lines.length, 11); i++) {
      const cols = lines[i].split(',').length;
      if (cols === 16) {
        validLines++;
      } else {
        invalidLines++;
      }
    }
    
    const status = invalidLines === 0 ? '✅' : '⚠️';
    console.log(`${status} ${fileName}:`);
    console.log(`   Total lines: ${lines.length - 1}`);
    console.log(`   Header columns: ${headerCols}`);
    console.log(`   Sample valid lines: ${validLines}/10`);
    if (invalidLines > 0) {
      console.log(`   Sample invalid lines: ${invalidLines}/10`);
    }
    
  } catch (error) {
    console.log(`❌ ${fileName}: Error reading file - ${error}`);
  }
});

console.log('\n' + '='.repeat(50));