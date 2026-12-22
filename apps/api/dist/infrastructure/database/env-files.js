import { join } from 'node:path';
const apiPackageRoot = join(import.meta.dirname, '../../..');
const monorepoRoot = join(apiPackageRoot, '../..');
export const neonEnvFilePaths = [
    join(monorepoRoot, '.env.local'),
    join(apiPackageRoot, '.env'),
];
//# sourceMappingURL=env-files.js.map