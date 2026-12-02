import postgres from 'postgres';

// Conexão com o PostgreSQL (somente no servidor).
// Criada sob demanda para o `next build` não exigir DATABASE_URL.

const globalForDb = globalThis as unknown as { sql?: postgres.Sql };

export function db(): postgres.Sql {
  if (globalForDb.sql) return globalForDb.sql;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL não configurada nas variáveis de ambiente.');
  }

  globalForDb.sql = postgres(url, {
    max: 10,
    // numeric (preço) volta como number, como acontecia no Supabase
    types: {
      numeric: {
        to: 1700,
        from: [1700],
        serialize: (x: number) => String(x),
        parse: (x: string) => Number(x),
      },
    },
  });
  return globalForDb.sql;
}
