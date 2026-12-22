import { BadRequestException } from '@nestjs/common';
export function parseInput(schema, value) {
    const result = schema['~standard'].validate(value);
    if (result instanceof Promise) {
        throw new BadRequestException('Async validation is not supported for auth inputs');
    }
    if (result.issues) {
        const messages = result.issues.map((issue) => issue.message);
        throw new BadRequestException(messages);
    }
    return result.value;
}
//# sourceMappingURL=parse-input.js.map