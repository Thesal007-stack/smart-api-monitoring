# API layering

| Layer | Path |
|-------|------|
| Presentation | `modules/*/*.resolver.ts`, `graphql/` |
| Application | `modules/*/*.service.ts` |
| Domain | `domain/entities/`, `domain/interfaces/` |
| Infrastructure | `infrastructure/database/`, `infrastructure/persistence/repositories/` |
| Shared | `shared/` |

See [docs/ARCHITECTURE.md](../../../docs/ARCHITECTURE.md) for dependency rules.