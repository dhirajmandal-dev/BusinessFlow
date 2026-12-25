import type { verifyAccessToken } from "../shared/utils/token.js";

// Automatically infers: { userId: string; role: string }
export type AuthUser = Awaited<ReturnType<typeof verifyAccessToken>>;

declare global {
  namespace Express {
    interface Locals {
      user?: AuthUser;
    }
  }
}
