import { DefaultNamingStrategy } from 'typeorm';

function toSnakeCase(value: string): string {
  return value
    .replace(/([A-Z])/g, '_$1')
    .toLowerCase()
    .replace(/^_/, '');
}

export class SnakeNamingStrategy extends DefaultNamingStrategy {
  override tableName(targetName: string, userSpecifiedName: string | undefined): string {
    return userSpecifiedName ?? toSnakeCase(targetName);
  }

  override columnName(
    propertyName: string,
    customName: string,
    embeddedPrefixes: string[],
  ): string {
    if (customName) {
      return customName;
    }
    const prefix = embeddedPrefixes.length
      ? `${embeddedPrefixes.map(toSnakeCase).join('_')}_`
      : '';
    return prefix + toSnakeCase(propertyName);
  }
}