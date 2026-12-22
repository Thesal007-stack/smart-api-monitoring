import { DefaultNamingStrategy } from 'typeorm';
function toSnakeCase(value) {
    return value
        .replace(/([A-Z])/g, '_$1')
        .toLowerCase()
        .replace(/^_/, '');
}
export class SnakeNamingStrategy extends DefaultNamingStrategy {
    tableName(targetName, userSpecifiedName) {
        return userSpecifiedName ?? toSnakeCase(targetName);
    }
    columnName(propertyName, customName, embeddedPrefixes) {
        if (customName) {
            return customName;
        }
        const prefix = embeddedPrefixes.length
            ? `${embeddedPrefixes.map(toSnakeCase).join('_')}_`
            : '';
        return prefix + toSnakeCase(propertyName);
    }
}
//# sourceMappingURL=snake-naming.strategy.js.map