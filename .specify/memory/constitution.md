# Secure Upload Server Constitution

<!--
Sync Impact Report
Version change: N/A -> 1.0.0
Added sections: Core Principles (Scope, Architecture and DI, Configuration, Code quality, Testing, Spec workflow), Governance
Removed sections: N/A
Follow-up TODOs: TODO(RATIFICATION_DATE)
-->

## Core Principles

### 1. Scope
A small Express + TypeScript server for uploading, storing and previewing files in
interchangeable storages (S3-compatible via SeaweedFS, SFTP). It exists to demonstrate
clean dependency injection. Keep it small: no new frameworks or DI containers.

### 2. Architecture and DI
- Dependencies are injected through constructors. No `new` of a concrete class outside
  the composition root and factories.
- All wiring happens in the composition root. Controllers contain no wiring.
- Code depends on interfaces, not concrete classes. All interfaces are prefixed with `I`
  (IFileStorage, IEncryption, IKeyStore, IImageScaler).
- A new capability = a new interface + at least one implementation + registration in the
  composition root. Storage backends must stay interchangeable (S3 and SFTP).
- Encryption is applied in UploadRequest; storages receive already-prepared data.

### 3. Configuration
- All configuration comes from environment variables, validated once at startup.
- Every new variable is added to .env.example and documented.
- Never commit secrets.

### 4. Code quality
- TypeScript strict mode; no `any`.
- Follow existing file layout and naming; reuse existing helpers before adding new ones.
- No new dependencies without justification in plan.md.
- A task is done only when type check, lint and build pass.

### 5. Testing
- New logic has unit tests, with dependencies replaced by fakes of the interfaces.
- Bug fix = failing test first. [confirm test framework]

### 6. Spec workflow
- One small feature per spec.
- Specs describe what and why only; technology belongs in plan.md.
- Read the existing code before planning, and match its conventions.

## Governance

The constitution supersedes all other practices. Amendments require a version bump and updating the LAST_AMENDED_DATE.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): date of first adoption | **Last Amended**: 2026-11-20
