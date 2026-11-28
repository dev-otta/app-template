import { parseEnv } from "@/lib/env-config";

export {
  parseEnv,
  resolveAppUrl,
  resolveTrustedOrigins,
} from "@/lib/env-config";

export const env = parseEnv(process.env);
