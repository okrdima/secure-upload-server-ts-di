# Tasks: File Scanning

**Input**: Design documents from `/specs/001-file-scanning/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: The examples below include test tasks. Tests are OPTIONAL - only include them if explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [X] T001 [P] Initialize project structure and dependencies

---\n

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T002 [P] Create `ThreatDetectedError` in `src/shared/types/index.ts`
- [ ] T003 [P] Implement `NoopScanner` in `src/domains/Scanner/NoopScanner.ts`
- [ ] T004 [P] Implement `ClamAvScanner` in `src/domains/Scanner/ClamAvScanner.ts`
- [ ] T005 [P] Implement `FakeScanner` in `src/domains/Scanner/FakeScanner.ts`
- [ ] T006 [P] Implement `ScannerFactory` in `src/domains/Scanner/ScannerFactory.ts`
- [ ] T007 [P] Implement `CompositeScanner` in `src/domains/Scanner/CompositeScanner.ts`
- [ ] T008 [P] Update `UploadRequest` to throw `ThreatDetectedError` in `src/domains/Attachment/Services/upload-request.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---\n

## Phase 3: User Story 1 - Successful Scan (Priority: P1) 🎯 MVP

**Goal**: An uploaded file passes through the configured scanner and is successfully stored.

**Independent Test**: Upload a known clean file and verify it is stored.

### Implementation for User Story 1

- [ ] T008 [US1] Integrate `ScannerFactory` into `src/domains/Attachment/Services/composition-root.ts`
- [ ] T009 [US1] Verify successful scan with `src/domains/Scanner/NoopScanner.ts`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---\n

## Phase 4: User Story 2 - Detected Threat (Priority: P1)

**Goal**: An uploaded file is identified as a threat and the upload is rejected.

**Independent Test**: Upload a known malicious file and verify the upload fails.

### Implementation for User Story 2

- [ ] T010 [US2] Verify threat detection with `src/domains/Scanner/FakeScanner.ts` using a threat flag

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---\n

## Phase 5: User Story 3 - Scanner Failure (Priority: P2)

**Goal**: If the scanner service is unavailable, the system fails securely.

**Independent Test**: Stop the scanner service and attempting an upload.

### Implementation for User Story 3

- [ ] T011 [US3] Implement fail-closed behavior in `src/domains/Scanner/ClamAvScanner.ts` for connection errors

**Checkpoint**: All user stories should now be independently functional

---\n

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T012 [P] Documentation updates in `docs/`
- [ ] T013 [P] Code cleanup and refactoring

---\n

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can then proceed in parallel (if staffed)
  - Or sequentially in priority order (P1 → P2 → P3)
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Can start after Foundational (Phase 2) - May integrate with US1 but should be independently testable
- **User Story 3 (P2)**: Can start after Foundational (Phase 2) - May integrate with US1/US2 but should be independently testable

### Within Each User Story

- Tests (if included) MUST be written and FAIL before implementation
- Models before services
- Services before endpoints
- Core implementation before integration
- Story complete before moving to next priority

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel (within Phase 2)
- Once Foundational phase completes, all user stories can start in parallel (if team capacity allows)
- All tests for a user story marked [P] can run in parallel
- Models within a story marked [P] can run in parallel
- Different user stories can be worked on in parallel by different team members

---\n

## Parallel Example: User Story 1

```bash
# Launch all models for User Story 1 together:
Task: "Integrate ScannerFactory into src/domains/Attachment/Services/composition-root.ts"
Task: "Verify successful scan with src/domains/Scanner/NoopScanner.ts"
```

---\n

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL - blocks all stories)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Test User Story 1 independently
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User story 1 → Test independently → Deploy/Demo (MVP!)
3. Add User story 2 → Test independently → Deploy/Demo
4. Add User story 3 → Test independently → Deploy/Demo
5. Each story adds value without breaking previous stories

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Foundational is done:
   - Developer A: User Story 1
   - Developer B: User Story 2
   - Developer C: User Story 3
3. Stories complete and integrate independently

---\n

## Notes

- [P] tasks = different files, no dependencies
- [Story] label maps task to specific user story for traceability
- Each user story should be independently completable and testable
- Verify tests fail before implementing
- Commit after each task or logical group
- Stop at any checkpoint to validate story independently
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence
