// Aplica sql/schema.sql (idempotente). Roda antes do servidor subir no container.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('[migrate] DATABASE_URL não configurada.');
  process.exit(1);
}

const schemaPath = fileURLToPath(new URL('../sql/schema.sql', import.meta.url));
const schema = await readFile(schemaPath, 'utf8');

const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
  await sql.unsafe(schema);
  console.log('[migrate] schema aplicado.');
} finally {
  await sql.end();
}
