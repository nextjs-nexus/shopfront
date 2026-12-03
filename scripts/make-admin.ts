// Gives an existing account full admin rights. The seeded demo admin is
// read-only, so use this for your own account:
//
//   npm run user:make-admin -- you@example.com
//
// Sign up on the site first, then run this against the same database
// (DATABASE_URL in .env). Sign out and in again to pick up the new role.

import 'dotenv/config';
import { PrismaNeon } from '@prisma/adapter-neon';
import { PrismaClient } from '@/lib/generated/prisma/client';
import { DEMO_ADMIN } from '@/lib/constants';

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();

  if (!email) {
    throw new Error('Usage: npm run user:make-admin -- you@example.com');
  }

  if (email === DEMO_ADMIN.email.toLowerCase()) {
    throw new Error(`${email} is the read-only demo admin; use your own account`);
  }

  const adapter = new PrismaNeon({
    connectionString: process.env.DATABASE_URL,
  });
  const prisma = new PrismaClient({ adapter });

  try {
    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: 'insensitive' } },
    });

    if (!user) {
      throw new Error(`No account with the email ${email}; sign up first`);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { role: 'admin' },
    });

    console.log(`${user.email} is now an admin.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
