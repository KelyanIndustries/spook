export interface Config {
  port: number;
  databaseUrl: string;
  otpUrl: string;
  photonUrl: string;
  corsOrigins: string[];
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`Invalid PORT: ${env.PORT}`);
  }
  return {
    port,
    databaseUrl: required(env, "DATABASE_URL"),
    otpUrl: required(env, "OTP_URL"),
    photonUrl: required(env, "PHOTON_URL"),
    corsOrigins: list(env.CORS_ORIGINS),
  };
}

function required(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}`);
  }
  return value;
}

/** Comma-separated list, empty entries dropped. */
function list(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item !== "");
}
