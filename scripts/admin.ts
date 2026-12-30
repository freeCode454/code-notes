import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { randomUUID } from "node:crypto";
import { db } from "../src/lib/db";
import { z } from "zod";
async function setup() {
  const email = z.email().parse(process.env.ADMIN_EMAIL).toLowerCase();
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret || secret.length < 14 || secret.length > 100)
    throw new Error("请通过 ADMIN_PASSWORD 提供 14 至 100 位站长密码");
  const password = await hashPassword(secret);
  await db.$transaction(async (tx) => {
    const id = randomUUID();
    const user = await tx.user.upsert({
      where: { email },
      update: {},
      create: { id, email, name: "站长", emailVerified: true },
    });
    const credentials = { providerId: "credential", accountId: user.id };
    await tx.account.upsert({
      where: { providerId_accountId: credentials },
      update: { password },
      create: { id: randomUUID(), userId: user.id, ...credentials, password },
    });
    await tx.session.deleteMany({ where: { userId: user.id } });
  });
  console.log("站长密码已设置，旧会话已撤销。");
}
setup().finally(() => db.$disconnect());
