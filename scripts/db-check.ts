import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

// Load from client/.env (where the VITE_ vars live)
dotenv.config({ path: path.resolve(__dirname, '../client/.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Error: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing in client/.env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ── Tables to verify ──────────────────────────────────────────────────────────
// ai_eval_ tables as requested + known real tables for comparison
const AI_EVAL_TABLES = [
  'ai_eval_assessment_sessions',
  'ai_eval_mcq_questions',
  'ai_eval_mcq_responses',
  'ai_eval_coding_problems',
  'ai_eval_code_submissions',
  'ai_eval_scenarios',
  'ai_eval_scenario_responses',
  'ai_eval_warnings',
  'ai_eval_access',
  'ai_eval_scoring_config',
  'ai_eval_results',
  'ai_eval_resumes',
];

const REAL_TABLES = [
  'practice_questions',
  'careers',
  'user_profiles',
  'user_progress',
  'scorecards',
  'user_career_selections',
];

interface TableResult {
  table: string;
  status: 'OK' | 'EMPTY' | 'FAILED' | 'NOT_FOUND';
  count: number;
  error?: string;
  columns?: string[];
}

async function checkTable(tableName: string): Promise<TableResult> {
  const { data, error, count } = await supabase
    .from(tableName)
    .select('*', { count: 'exact', head: false })
    .limit(1);

  if (error) {
    const notFound = error.message.includes('schema cache') || error.message.includes('does not exist');
    return {
      table: tableName,
      status: notFound ? 'NOT_FOUND' : 'FAILED',
      count: 0,
      error: error.message,
    };
  }

  const rowCount = count ?? 0;
  const columns = data?.[0] ? Object.keys(data[0]) : [];

  return {
    table: tableName,
    status: rowCount === 0 ? 'EMPTY' : 'OK',
    count: rowCount,
    columns,
  };
}

async function runDiagnostic() {
  const logLines: string[] = [];
  const log = (line: string) => { console.log(line); logLines.push(line); };

  log(`🚀 Supabase Diagnostic — project: ksjgsgebjnpwyycnptom`);
  log(`   URL: ${supabaseUrl}`);
  log(`   Time: ${new Date().toISOString()}\n`);

  // ── ai_eval_ tables ──────────────────────────────────────────────────────
  log('── ai_eval_ Tables ─────────────────────────────────────────');
  const aiResults: TableResult[] = [];
  for (const t of AI_EVAL_TABLES) {
    process.stdout.write(`  Checking ${t.padEnd(30)} `);
    const result = await checkTable(t);
    aiResults.push(result);

    if (result.status === 'OK') {
      const line = `✅ OK       (${result.count.toLocaleString()} rows) cols: ${result.columns?.slice(0,5).join(', ')}…`;
      log(line);
    } else if (result.status === 'EMPTY') {
      const line = `⚠️  EMPTY    (0 rows — build empty state UI)`;
      log(line);
    } else if (result.status === 'NOT_FOUND') {
      const line = `❌ NOT FOUND — table does not exist in public schema`;
      log(line);
    } else {
      const line = `🔴 FAILED   — ${result.error}`;
      log(line);
    }
  }

  // ── Real tables ──────────────────────────────────────────────────────────
  log('\n── Real Tables (confirmed data) ────────────────────────────');
  const realResults: TableResult[] = [];
  for (const t of REAL_TABLES) {
    process.stdout.write(`  Checking ${t.padEnd(30)} `);
    const result = await checkTable(t);
    realResults.push(result);

    if (result.status === 'OK') {
      log(`✅ OK       (${result.count.toLocaleString()} rows)`);
    } else if (result.status === 'EMPTY') {
      log(`⚠️  EMPTY    (0 rows)`);
    } else if (result.status === 'NOT_FOUND') {
      log(`❌ NOT FOUND`);
    } else {
      log(`🔴 FAILED   — ${result.error}`);
    }
  }

  // ── Summary ──────────────────────────────────────────────────────────────
  log('\n────────────────────────────────────────────────────────────');

  const aiNotFound  = aiResults.filter(r => r.status === 'NOT_FOUND');
  const aiEmpty     = aiResults.filter(r => r.status === 'EMPTY');
  const aiOk        = aiResults.filter(r => r.status === 'OK');
  const realOk      = realResults.filter(r => r.status === 'OK');

  if (aiNotFound.length > 0) {
    log(`\n⚠️  SCHEMA ALERT: ${aiNotFound.length} ai_eval_ tables do NOT exist:`);
    aiNotFound.forEach(r => log(`   • ${r.table}`));
    log(`\n   These tables need to be created in Supabase before UI can be built.`);
    log(`   Run the SQL schema files in your project root to create them.`);
  }

  if (aiEmpty.length > 0) {
    log(`\n💡 EMPTY STATE NEEDED for ${aiEmpty.length} table(s):`);
    aiEmpty.forEach(r => log(`   • ${r.table} — build empty state UI`));
  }

  if (aiOk.length > 0) {
    log(`\n✅ READY FOR UI: ${aiOk.length} ai_eval_ table(s) have live data`);
    aiOk.forEach(r => log(`   • ${r.table} (${r.count.toLocaleString()} rows)`));
  }

  log(`\n📊 Real tables with data: ${realOk.map(r => `${r.table}(${r.count.toLocaleString()})`).join(', ')}`);

  // ── Write log file ────────────────────────────────────────────────────────
  const logPath = path.resolve(__dirname, 'db-check.log');
  fs.writeFileSync(logPath, logLines.join('\n'), 'utf-8');
  log(`\n📝 Full log written to: scripts/db-check.log`);

  // ── Exit code ─────────────────────────────────────────────────────────────
  const hasFailed = aiResults.some(r => r.status === 'FAILED');
  if (hasFailed) {
    log('\n🚫 DIAGNOSTIC FAILED: Fix errors above before building UI.');
    process.exit(1);
  } else if (aiNotFound.length === AI_EVAL_TABLES.length) {
    log('\n🚫 DIAGNOSTIC BLOCKED: No ai_eval_ tables exist. Create schema first.');
    process.exit(1);
  } else {
    log('\n🎉 DIAGNOSTIC COMPLETE: Connection stable. See summary above.');
  }
}

runDiagnostic();
