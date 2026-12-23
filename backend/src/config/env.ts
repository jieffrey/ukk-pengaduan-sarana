function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} belum diisi`);
  }
  return value;
}

function port(name: string, fallback: number): number {
  const value = process.env[name];
  if (!value) return fallback;

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    throw new Error(`Environment variable ${name} harus berupa port 1-65535`);
  }
  return parsed;
}

export const env = {
  databaseUrl: required("DATABASE_URL"),
  port: port("PORT", 4000),
};
