import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import os from "os";
import path from "path";

const PROJECT_DATA_DIR = path.join(process.cwd(), "data");
const TMP_DATA_DIR = path.join(os.tmpdir(), "dealscout-data");

function isReadOnlyEnv(): boolean {
  return process.env.VERCEL === "1" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function resolveReadPath(filename: string): string {
  const tmpPath = path.join(TMP_DATA_DIR, filename);
  if (isReadOnlyEnv() && existsSync(tmpPath)) {
    return tmpPath;
  }
  const projectPath = path.join(PROJECT_DATA_DIR, filename);
  if (existsSync(projectPath)) {
    return projectPath;
  }
  return tmpPath;
}

export function readLocalJson<T>(filename: string, fallback: T): T {
  try {
    const file = resolveReadPath(filename);
    if (!existsSync(file)) return fallback;
    return JSON.parse(readFileSync(file, "utf-8")) as T;
  } catch {
    return fallback;
  }
}

export function writeLocalJson<T>(filename: string, data: T): boolean {
  const targetDir = isReadOnlyEnv() ? TMP_DATA_DIR : PROJECT_DATA_DIR;
  try {
    if (!existsSync(targetDir)) mkdirSync(targetDir, { recursive: true });
    writeFileSync(path.join(targetDir, filename), JSON.stringify(data, null, 2));
    return true;
  } catch {
    // Fallback to os.tmpdir() if project dir is read-only; never crash SSR/API routes.
    try {
      if (!existsSync(TMP_DATA_DIR)) mkdirSync(TMP_DATA_DIR, { recursive: true });
      writeFileSync(path.join(TMP_DATA_DIR, filename), JSON.stringify(data, null, 2));
      return true;
    } catch {
      return false;
    }
  }
}
