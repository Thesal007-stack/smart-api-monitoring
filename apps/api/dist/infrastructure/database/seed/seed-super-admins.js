import { UserRole } from '@acme/contracts';
import * as bcrypt from 'bcrypt';
import dataSource from '../data-source.js';
import { User } from '../../../domain/entities/user.entity.js';
import { SUPER_ADMIN_SEED_EMAILS } from './super-admin-accounts.js';
const BCRYPT_ROUNDS = 12;
async function seedSuperAdmins() {
    const password = process.env.SEED_SUPER_ADMIN_PASSWORD ?? process.env.SEED_ADMIN_PASSWORD;
    if (!password) {
        console.log('Set SEED_SUPER_ADMIN_PASSWORD (or SEED_ADMIN_PASSWORD) to seed super admin accounts.');
        return;
    }
    await dataSource.initialize();
    const users = dataSource.getRepository(User);
    try {
        for (const email of SUPER_ADMIN_SEED_EMAILS) {
            const existing = await users.findOne({ where: { email } });
            if (existing) {
                if (existing.role !== UserRole.ADMIN) {
                    existing.role = UserRole.ADMIN;
                    await users.save(existing);
                    console.log(`Promoted to ADMIN: ${email}`);
                }
                else {
                    console.log(`Already ADMIN: ${email}`);
                }
                continue;
            }
            const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
            await users.save(users.create({
                email,
                passwordHash,
                role: UserRole.ADMIN,
            }));
            console.log(`Seeded ADMIN: ${email}`);
        }
    }
    finally {
        await dataSource.destroy();
    }
}
await seedSuperAdmins();
//# sourceMappingURL=seed-super-admins.js.map