import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import * as argon2 from "argon2";
// Prisma - Prisma.UserCreateInputなど、生成された型をまとめる名前空間
// PrismaClient - DBを操作するクライアントAPI
// Role - Prismaのスキーマで定義したenum
import { Prisma, PrismaClient, Role } from "../generated/prisma/client.js";

const adapter = new PrismaPg({
  connectionString: process.env["DATABASE_URL"],
});

const prisma = new PrismaClient({ adapter });

async function main() {
  {
    // # レコードを1件削除
    console.log("# レコードを1件削除");

    const post = await prisma.post.delete({
      where: {
        id: 1,
      },
    });

    console.dir(post, { depth: null });
  }

  {
    // # レコードを複数件削除
    console.log("# レコードを複数件削除");

    // titleに"Next.js"を含む投稿を削除する
    const posts = await prisma.post.deleteMany({
      where: {
        title: {
          contains: "Next.js",
        },
      },
    });

    console.dir(posts, { depth: null });
  }

  {
    // # 全てのレコードを削除
    console.log("# 全てのレコードを削除");

    const tags = await prisma.tag.deleteMany();
    const posts = await prisma.post.deleteMany();
    const profiles = await prisma.profile.deleteMany();
    const users = await prisma.user.deleteMany();

    console.dir(tags, { depth: null });
    console.dir(posts, { depth: null });
    console.dir(profiles, { depth: null });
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
