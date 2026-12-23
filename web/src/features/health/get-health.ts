export type Health = {
  backend: "up" | "down";
  database: "up" | "down" | "unknown";
};

type HealthResponse = { database: "up" | "down" };

function isHealthResponse(body: unknown): body is HealthResponse {
  return (
    typeof body === "object" &&
    body !== null &&
    "database" in body &&
    (body.database === "up" || body.database === "down")
  );
}

/** Mengecek backend dan database lewat /health. Output: status keduanya, tidak pernah gagal. */
export async function getHealth(): Promise<Health> {
  try {
    const response = await fetch("/api/v1/health", {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    // Status 503 tetap dibaca, karena artinya backend hidup tapi database mati.
    const body: unknown = await response.json();
    if (isHealthResponse(body)) {
      return { backend: "up", database: body.database };
    }
  } catch {
    // Kalau backend mati, proxy Next.js membalas 500 tanpa JSON.
  }
  return { backend: "down", database: "unknown" };
}
