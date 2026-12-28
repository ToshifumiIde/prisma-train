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
    console.log("# 1行のデータを追加");

    await prisma.post.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();

    // userの作成（Prisma Client APIであるprisma.user.create()の呼び出し）
    const createUser = await prisma.user.create({
      data: {
        email: "alice@example.com",
        name: "Alice",
        password: await argon2.hash("alicepass123"),
        role: Role.USER,
      },
    });
    // ランタイムによりprisma.user.create()がSQLに変換され、クエリエンジンに渡される

    console.dir(createUser);
    // 出力される内容
    // {
    //   id: 1,
    //   email: 'alice@example.com',
    //   name: 'Alice',
    //   password: '$argon2id$v=19$m=65536,t=3,p=4$mivNTThFUgx1SD9bvv5GeQ$v5B7Sc9DD8S/zomt87QdmME7Dd2M30h4PPDsIOTr7Kc',
    //   role: 'USER'
    // }
  }

  {
    console.log("### Prismaで生成された型を利用");

    await prisma.post.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();

    // Userテーブルへの create にデータ投入する場合は、 Prisma.UserCreateInputを使用する
    const user: Prisma.UserCreateInput = {
      email: "bob@example.com",
      name: "Bob",
      password: await argon2.hash("bobpass123"),
      role: Role.USER,
    };

    const createUser = await prisma.user.create({ data: user });

    console.dir(createUser);
    // 出力結果
    // {
    //   id: 2,
    //   email: 'bob@example.com',
    //   name: 'Bob',
    //   password: '$argon2id$v=19$m=65536,t=3,p=4$B70j0ZIjOLhv8wwSCBiCmQ$gGliCWmYUJJGw0OXWFZeEWU+TjGi9WX9LIRPrQfdS+4',
    //   role: 'USER'
    // }
  }

  {
    console.log("# 複数行のデータを追加");

    await prisma.post.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();

    const user1: Prisma.UserCreateInput = {
      email: "chris@example.io",
      name: "Chris",
      password: await argon2.hash("chrispass123"),
      role: Role.USER,
    };
    const user2: Prisma.UserCreateInput = {
      email: "andrew@example.io",
      name: "Andrew",
      password: await argon2.hash("andrewpass123"),
      role: Role.ADMIN,
    };

    // userを複数件作成する場合、data:に[]で配列を渡す。
    const createUsers = await prisma.user.createMany({ data: [user1, user2] });

    console.dir(createUsers, { depth: null });
    // {count: 2}
  }

  {
    console.log("# 生成された型を利用して複数行のデータを追加");

    await prisma.post.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();

    const users: Prisma.UserCreateInput[] = [
      {
        email: "taro@example.com",
        name: "Taro",
        password: await argon2.hash("taropass123"),
        role: Role.USER,
      },
      {
        email: "hanako@example.com",
        name: "Hanako",
        password: await argon2.hash("hanakopass123"),
        role: Role.ADMIN,
      },
    ];

    // User テーブルにデータを追加
    const createUsers = await prisma.user.createMany({ data: users });

    console.dir(createUsers, { depth: null });
    // {count: 2 }
  }

  {
    // # 関連テーブルへの書き込み
    console.log("# 関連テーブルへの書き込み");

    await prisma.post.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();

    // "posts" や "tags" を指定することで、同時にデータの書き込みが可能
    const createUser = await prisma.user.create({
      data: {
        email: "ken@example.com",
        name: "Ken",
        password: await argon2.hash("kenpass123"),
        role: Role.USER,
        // postsを指定して同時データ書き込みを追加
        posts: {
          // createを指定することで、関連する別テーブルのPostへ複数行データの書き込みが可能
          create: [
            {
              title: "Learn Prisma Client",
              tags: {
                create: {
                  name: "Prisma",
                },
              },
            },
            {
              title: "Practice TypeScript",
              tags: {
                create: {
                  name: "TypeScript",
                },
              },
            },
          ],
        },
      },
    });

    console.dir(createUser, { depth: null });
    // {
    //   id: 7,
    //   email: 'ken@example.com',
    //   name: 'Ken',
    //   password: '$argon2id$v=19$m=65536,t=3,p=4$X3RUTPYhN9Kzas6BbGCXaQ$ujwGledimwA6FYGYfg8Qfzfm5DKbZuQzhzBN3bg63u0',
    //   role: 'USER'
    // }
  }

  {
    // ### 複数行書き込みにcreateManyを使用
    console.log("### 複数行書き込みにcreateManyを使用");

    await prisma.post.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();

    const createUser = await prisma.user.create({
      data: {
        email: "ken@example.com",
        name: "Ken",
        password: await argon2.hash("kenpass123"),
        role: Role.USER,
        posts: {
          // createManyでデータを作成、この場合、dataでデータを指定する
          createMany: {
            data: [
              {
                title: "Learn Prisma Client",
              },
              {
                title: "Practice TypeScript",
              },
            ],
          },
        },
      },
    });

    console.dir(createUser, { depth: null });
    // {
    //   id: 8,
    //   email: 'ken@example.com',
    //   name: 'Ken',
    //   password: '$argon2id$v=19$m=65536,t=3,p=4$XWCJGpCYcEWFmCTyTmhDWg$p/SwVdizCPLvfYZhx3Hl0GyjBHS/zW5hKc4hLW3nu9M',
    //   role: 'USER'
    // }
  }

  {
    // ### 返却値の操作（include）
    console.log("### 返却値の操作（include）");

    await prisma.post.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();

    const createUser = await prisma.user.create({
      data: {
        email: "ken@example.com",
        name: "Ken",
        password: await argon2.hash("kenpass123"),
        role: Role.USER,
        posts: {
          // createを指定することで、関連する別テーブルのpostへ複数行データの書き込みが可能
          create: [
            {
              title: "Learn Prisma Client",
              tags: {
                // createを指定することで、関連する別テーブルのtagへ複数行データの書き込みが可能
                create: {
                  name: "Prisma",
                },
              },
            },
            {
              title: "Practice TypeScript",
              tags: {
                create: {
                  name: "TypeScript",
                },
              },
            },
          ],
        },
      },
      // includeを指定することで、返却値のcreateUserにpostsを含めることが可能
      include: {
        posts: {
          // postsにincludeを指定することで、返却値のpostsにtagsを含めることが可能
          include: {
            tags: true,
          },
        },
      },
    });

    console.dir(createUser, { depth: null });
    // {
    //   id: 9,
    //   email: 'ken@example.com',
    //   name: 'Ken',
    //   password: '$argon2id$v=19$m=65536,t=3,p=4$E9x8lg0V7DEY7xb8rcNyBw$m8krJzHYO736nUKoc4g/Ek9+xoP9Ncu/akKlOu7CpOk',
    //   role: 'USER',
    //   posts: [
    //     {
    //       id: 5,
    //       createdAt: 2024-09-29T13:03:41.262Z,
    //       updatedAt: 2024-09-29T13:03:41.262Z,
    //       title: 'Learn Prisma Client',
    //       likes: 0,
    //       published: false,
    //       authorId: 9,
    //       tags: [ { id: 3, name: 'Prisma' } ]
    //     },
    //     {
    //       id: 6,
    //       createdAt: 2024-09-29T13:03:41.262Z,
    //       updatedAt: 2024-09-29T13:03:41.262Z,
    //       title: 'Practice TypeScript',
    //       likes: 0,
    //       published: false,
    //       authorId: 9,
    //       tags: [ { id: 4, name: 'TypeScript' } ]
    //     }
    //   ]
    // }
  }

  {
    // ### 返却値の操作（select）
    console.log("### 返却値の操作（select）");

    // Prisma Client APIの呼び出し、ランタイムでSQLに変換される
    await prisma.post.deleteMany();
    await prisma.tag.deleteMany();
    await prisma.profile.deleteMany();
    await prisma.user.deleteMany();

    const createUser = await prisma.user.create({
      data: {
        email: "ken@example.com",
        name: "Ken",
        password: await argon2.hash("kenpass123"),
        role: Role.USER,
        posts: {
          create: [
            {
              title: "Learn Prisma Client",
              tags: {
                create: {
                  name: "Prisma",
                },
              },
            },
            {
              title: "Practice TypeScript",
              tags: {
                create: {
                  name: "TypeScript",
                },
              },
            },
          ],
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        role: true,
        posts: {
          select: {
            id: true,
            title: true,
            likes: true,
            published: true,
            authorId: true,
            createdAt: true,
            updatedAt: true,
            tags: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    console.dir(createUser, { depth: null });
  }
}

main()
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  })
  .finally(async () => {
    // コネクションプール（DB接続）の切断
    await prisma.$disconnect();
  });

// コネクションプールが確立されるのは、最初のawait prisma.posts.deleteMany()を実行したタイミング
// ここでコネクションプールが確立され、最初のDB接続の1本目が確立される
// awaitしないと実行されない
// コネクションプールの作成とDB接続の確立は別
