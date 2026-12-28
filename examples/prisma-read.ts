import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
// Prismaの7系では、以下のものはgeneratedに生成する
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
    console.log("# 全件取得 findMany()");

    // Userテーブルからすべてのユーザーを取得する
    const users = await prisma.user.findMany();

    console.dir(users, { dapth: null });
  }

  {
    console.log("# 一意のレコードを取得 findUnique()");

    // Userテーブルから「IDまたは一意のフィールド」でレコードを取得する
    const user = prisma.user.findUnique({
      where: {
        email: "alice@example.com",
      },
    });

    console.dir(user, { depth: null });
  }

  {
    console.log("# 複数のレコードから最初の一致するレコードを取得 findFirst()");

    const user = await prisma.user.findFirst({
      orderBy: {
        id: "asc",
      },
    });

    // 第二引数で、取得したオブジェクトのネストや配列を表示する深さを指定する
    // nullの場合、全階層を取得する
    console.dir(user, { depth: null });
  }

  {
    console.log("# レコードの絞り込み");
    console.log("### 条件を指定して全件取得");

    const users = await prisma.user.findMany({
      where: {
        email: {
          endsWith: "b@example.com",
        },
      },
    });

    console.dir(users, { depth: null });
  }

  {
    console.log("### 関連テーブルのフィールドで絞り込み");

    // profileのbioに指定の文字列を含むユーザーを取得する
    const users = await prisma.user.findMany({
      where: {
        // 関連テーブルのprofileを指定
        profile: {
          bio: {
            contains: "Prisma",
          },
        },
      },
      // includeを指定しない場合、userの情報のみ取得される
      include: {
        profile: true,
      },
    });

    console.dir(users, { depth: null });
  }

  {
    console.log("### ロジカル演算子を使用して複数条件で絞り込む");

    // nameがBで始まるユーザー
    // または
    // profileのbioにPrismaを含み、かつroleがUSERで、かつpostsのtitleにIが含まれるユーザー
    const users = await prisma.user.findMany({
      where: {
        OR: [
          {
            name: {
              startsWith: "B",
            },
          },
          {
            AND: {
              profile: {
                bio: {
                  contains: "Prisma",
                },
              },
              role: {
                equals: "USER",
              },
              posts: {
                some: {
                  title: {
                    contains: "I",
                  },
                },
              },
            },
          },
        ],
      },
      include: {
        posts: true,
        profile: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    console.dir(users, { depth: null });
  }

  {
    // ### 取得するレコード数を制限
    console.log("### 取得するレコード数をtakeで制限");

    // id の昇順で並び替えて、最初の1件のレコードを取得する。
    const users = await prisma.user.findMany({
      take: 1,
      orderBy: {
        id: "asc",
      },
    });

    console.dir(users, { depth: null });
  }

  {
    // # 並び替え
    console.log("# 並び替え");

    // 全ユーザーをIDの降順で取得する
    const users = await prisma.user.findMany({
      orderBy: {
        id: "desc",
      },
    });

    console.dir(users, { depth: null });
  }

  {
    // ### 関連テーブルのフィールドで並び替え
    console.log("### 関連テーブルのフィールドで並び替え");

    // ユーザーをprofileのIDの昇順で取得する
    const users = await prisma.user.findMany({
      orderBy: {
        profile: {
          id: "desc",
        },
      },
      include: {
        profile: true,
      },
    });

    console.dir(users, { depth: true });
  }

  {
    // ### 関連テーブルのフィールドで集計された値で並び替え
    console.log("### 関連テーブルのフィールドで集計された値で並び替え");

    // ユーザーを投稿数の降順で取得
    const users = await prisma.user.findMany({
      orderBy: {
        posts: {
          _count: "desc",
        },
      },
      include: {
        posts: true,
      },
    });

    console.dir(users, { depth: true });
  }

  {
    // # フィールドの絞り込み
    console.log("# フィールドの絞り込み select");

    // emailフィールドのみ取得
    const users = await prisma.user.findMany({
      select: {
        email: true,
      },
    });

    console.dir(users, { depth: true });
  }

  {
    // ### 関連テーブルのレコードを取得
    console.log("### 関連テーブルのレコードを取得");

    // 関連するposts全件とProfileの指定フィールドを含むユーザーを1件取得
    const users = await prisma.user.findFirst({
      include: {
        posts: true,
        profile: {
          select: {
            bio: true,
          },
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
    // コネクションプール（DB接続）の切断
    await prisma.$disconnect();
  });

// コネクションプールが確立されるのは、最初のawait prisma.posts.deleteMany()を実行したタイミング
// ここでコネクションプールが確立され、最初のDB接続の1本目が確立される
// awaitしないと実行されない
// コネクションプールの作成とDB接続の確立は別
