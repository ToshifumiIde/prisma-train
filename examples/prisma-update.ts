import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
// Prisma - Prismaによって生成された型をまとめる名前空間
// PrismaClient - DB操作を提供するクライアントAPI
// Role - Prismaのスキーマで定義したenum
import { Prisma, PrismaClient, Role } from "../generated/prisma/client.js";
import * as argon2 from "argon2";

const adapter = new PrismaPg({
  connectionString: process.env["DATABASE_URL"],
});

const prisma = new PrismaClient({ adapter });

async function main() {
  {
    console.log("# レコードを1件更新 update() (updateMany()で複数件)");

    // where句で対象を指定し、dataで更新データを指定する
    const user = await prisma.user.update({
      where: {
        email: "bob@example.com",
      },
      data: {
        email: "bob_new_email@example.com",
      },
    });

    console.dir(user, { depth: null });
  }

  {
    console.log("レコードを複数件更新する updateMany()");

    // 指定ユーザーのroleを更新する
    const users = await prisma.user.updateMany({
      where: {
        email: {
          contains: "@example.com",
        },
      },
      data: {
        role: "ADMIN",
      },
    });

    console.dir(users, { depth: null });
  }

  {
    console.log("# 更新 or 作成 (Upsert) upsert()");

    const user = await prisma.user.upsert({
      where: {
        email: "alice@example.com",
      },
      update: {
        name: "Alice Jackson",
        role: "ADMIN",
      },
      create: {
        email: "alice@example.com",
        name: "Alice Jackson",
        role: "ADMIN",
        password: await argon2.hash("alicepass123"),
      },
      include: {
        profile: true,
      },
    });

    console.dir(user, { depth: true });
  }

  {
    console.log("# 数値を更新");

    const users = await prisma.post.update({
      where: {
        id: 1,
      },
      data: {
        likes: {
          increment: 1,
        },
      },
    });

    console.dir(users, { depth: null });
  }
}

main()
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
