import { NestFactory } from '@nestjs/core';
import { UserRole } from '@acme/contracts';
import { AppModule } from '../../../app.module.js';
import { UsersService } from '../../../modules/users/users.service.js';

/**
 * Optional dev admin account when `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` are set.
 * Idempotent: skips if the email already exists.
 */
async function seedAdminUser(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    console.log('SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD not set; skipping admin seed.');
    return;
  }

  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
  try {
    const usersService = app.get(UsersService);
    if (await usersService.findByEmail(email)) {
      console.log(`Admin seed skipped: ${email} already exists.`);
      return;
    }
    await usersService.registerWithRole({ email, password }, UserRole.ADMIN);
    console.log(`Seeded admin user: ${email}`);
  } finally {
    await app.close();
  }
}

await seedAdminUser();