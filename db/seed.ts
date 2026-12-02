// Replaces everything in the database with the Kiln & Crema demo catalog.
//
//   npm run db:seed
//
// WARNING: this deletes all products, users, orders, carts and reviews first.

import 'dotenv/config';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '@/lib/generated/prisma/client';
import { buildSampleData } from './sample-data';
import { hash } from '@/lib/encrypt';

async function main() {
  const adapter = new PrismaNeon({
    connectionString: process.env.DATABASE_URL,
  });
  const prisma = new PrismaClient({ adapter });

  try {
    const data = buildSampleData();

    // Clear old data, children first
    await prisma.review.deleteMany();
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.cart.deleteMany();
    await prisma.productVariant.deleteMany();
    await prisma.product.deleteMany();
    await prisma.account.deleteMany();
    await prisma.session.deleteMany();
    await prisma.verificationToken.deleteMany();
    await prisma.user.deleteMany();

    const users = await Promise.all(
      data.users.map(async (user) => ({
        ...user,
        password: user.password ? await hash(user.password) : null,
      }))
    );

    await prisma.user.createMany({ data: users });
    await prisma.product.createMany({ data: data.products });
    await prisma.productVariant.createMany({ data: data.variants });
    await prisma.review.createMany({ data: data.reviews });

    console.log(
      `Seeded ${data.products.length} products, ${data.variants.length} variants, ` +
        `${data.reviews.length} reviews and ${data.users.length} users.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
