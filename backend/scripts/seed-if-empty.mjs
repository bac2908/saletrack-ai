import { spawnSync } from 'node:child_process';
import pg from 'pg';

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

let hasUsers;

try {
  const result = await pool.query('SELECT EXISTS (SELECT 1 FROM "User" LIMIT 1) AS "hasUsers"');
  hasUsers = result.rows[0]?.hasUsers === true;
} finally {
  await pool.end();
}

if (hasUsers) {
  console.log('Database already contains users; skipping demo seed.');
  process.exit(0);
}

console.log('Empty database detected; loading demo data...');
const seed = spawnSync('npm', ['run', 'prisma:seed', '--workspace', 'backend'], {
  cwd: process.cwd(),
  env: process.env,
  stdio: 'inherit',
});

if (seed.error) {
  throw seed.error;
}

if (seed.status !== 0) {
  throw new Error(`Demo seed failed with exit code ${seed.status ?? 'unknown'}.`);
}
