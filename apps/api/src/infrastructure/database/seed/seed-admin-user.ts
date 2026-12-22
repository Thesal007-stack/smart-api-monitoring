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
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await usersService.findByEmail(normalizedEmail);
    if (existing) {
      await usersService.setPassword(existing.id, password);
      if (existing.role !== UserRole.ADMIN) {
        await usersService.setRole(existing.id, UserRole.ADMIN);
      }
      console.log(`Updated admin password: ${normalizedEmail}`);
      return;
    }
    await usersService.registerWithRole(
      { email: normalizedEmail, password },
      UserRole.ADMIN,
    );
    console.log(`Seeded admin user: ${normalizedEmail}`);
  } finally {
    await app.close();
  }
}

await seedAdminUser();