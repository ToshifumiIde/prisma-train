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
    // # 全てのレコードの削除をトランザクションで実行
    console.log("# 全てのレコードの削除をトランザクションで実行");

    // awaitをつけない
    const deleteTag = prisma.tag.deleteMany();
    const deletePost = prisma.post.deleteMany();
    const deleteProfile = prisma.profile.deleteMany();
    const deleteUser = prisma.user.deleteMany();

    const transaction = await prisma.$transaction([
      deleteTag,
      deletePost,
      deleteProfile,
      deleteUser,
    ]);

    console.dir(transaction, { depth: null });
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
