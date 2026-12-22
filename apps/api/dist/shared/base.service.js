import { NotFoundException } from '@nestjs/common';
export class BaseService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    findById(id) {
        return this.repository.findOne({
            where: { id },
        });
    }
    create(data) {
        return this.repository.save(this.repository.create(data));
    }
    async update(id, data) {
        await this.repository.update(id, data);
        const updated = await this.findById(id);
        if (!updated) {
            throw new NotFoundException(`Record ${id} not found`);
        }
        return updated;
    }
    async remove(id) {
        const result = await this.repository.delete(id);
        if (!result.affected) {
            throw new NotFoundException(`Record ${id} not found`);
        }
    }
}
//# sourceMappingURL=base.service.js.map