import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import * as argon2 from "argon2";
import { PrismaClient, Role } from "../generated/prisma/client.js";

const adapter = new PrismaPg({
  connectionString: process.env["DATABASE_URL"]!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clear existing data
  await prisma.profile.deleteMany();
  await prisma.post.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const alice = await prisma.user.create({
    data: {
      email: "alice@example.com",
      name: "Alice",
      password: await argon2.hash("alicepass123"),
      role: Role.USER,
    },
  });
  const bob = await prisma.user.create({
    data: {
      email: "bob@example.com",
      name: "Bob",
      password: await argon2.hash("bobpass123"),
      role: Role.ADMIN,
    },
  });
  const charlie = await prisma.user.create({
    data: {
      email: "charlie@example.com",
      name: "Charlie",
      password: await argon2.hash("charliepass123"),
      role: Role.USER,
    },
  });

  // Create Profiles
  await prisma.profile.create({
    data: {
      bio: "I love Prisma",
      userId: alice.id,
    },
  });
  await prisma.profile.create({
    data: {
      bio: "Prisma is awesome",
      userId: bob.id,
    },
  });
  await prisma.profile.create({
    data: {
      bio: "Prisma is awesome",
      userId: charlie.id,
    },
  });

  // Create Tags
  const prismaTag = await prisma.tag.create({
    data: { name: "Prisma" },
  });
  const typeScriptTag = await prisma.tag.create({
    data: { name: "TypeScript" },
  });
  const nextjsTag = await prisma.tag.create({
    data: { name: "Next.js" },
  });

  // Create Posts
  await prisma.post.create({
    data: {
      title: "I started using Prisma with TypeScript Project",
      authorId: alice.id,
      tags: { connect: [{ id: prismaTag.id }, { id: typeScriptTag.id }] },
    },
  });
  await prisma.post.create({
    data: {
      title: "I need to study Prisma more",
      authorId: alice.id,
      tags: { connect: [{ id: prismaTag.id }] },
    },
  });
  await prisma.post.create({
    data: {
      title: "I cannot wait for Next.js Conference",
      authorId: charlie.id,
      tags: { connect: [{ id: nextjsTag.id }] },
    },
  });
  await prisma.post.create({
    data: {
      title: "I am planning to use Prisma",
      authorId: charlie.id,
      tags: { connect: [{ id: prismaTag.id }] },
    },
  });
  await prisma.post.create({
    data: {
      title: "I am doing 100 Days' TypeScript Challenging",
      authorId: charlie.id,
      tags: { connect: [{ id: typeScriptTag.id }] },
    },
  });

  console.log("Seed data inserted successfully.");
}

main()
  .catch((e) => {
    console.error("シードデータの作成に失敗しました。", e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
