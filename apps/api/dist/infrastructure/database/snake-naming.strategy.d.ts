import { DefaultNamingStrategy } from 'typeorm';
export declare class SnakeNamingStrategy extends DefaultNamingStrategy {
    tableName(targetName: string, userSpecifiedName: string | undefined): string;
    columnName(propertyName: string, customName: string, embeddedPrefixes: string[]): string;
}
