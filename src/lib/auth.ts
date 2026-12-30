import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, disableSignUp: true },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 25,
    customRules: { "/sign-in/email": { window: 60, max: 5 } },
  },
  user: { changeEmail: { enabled: false } },
});
export async function admin() {
  const session = await auth.api.getSession({ headers: await headers() });
  return session &&
    session.user.email === process.env.ADMIN_EMAIL?.toLowerCase()
    ? session.user
    : null;
}
export async function requireAdmin() {
  const user = await admin();
  if (!user) redirect("/admin/login");
  return user;
}
