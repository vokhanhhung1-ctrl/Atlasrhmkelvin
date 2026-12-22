# Security Specification: Học Phần Đầu - Giải Phẫu Xương Sọ

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: `/users/{userId}` contains private email PII and is strictly readable and writable ONLY by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. **Master Gate Subcollection Integrity**: `/users/{userId}/lessonStates/{lessonId}` can only be read or written if the parent `/users/{userId}` document exists and its `uid` matches `request.auth.uid`.
3. **Immutable Identity & Timestamps**: `uid` / `ownerId`, `lessonId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Bounded Payloads**: `lessonId` must match `^lesson-[1-5]$`, `customLabels` is strictly bounded (`<= 120` elements), and string fields enforce explicit `.size()` limits.
5. **No Shadow Fields**: Every create and update explicitly validates exact allowed keys via `hasAll`/`hasOnly` and `affectedKeys().hasOnly()`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read** of `/users/uid1/lessonStates/lesson-1`.
2. **Unverified email write** (`email_verified: false`) to `/users/uid1`.
3. **Cross-user PII read**: `uid2` attempting `get` on `/users/uid1`.
4. **Cross-user subcollection read**: `uid2` attempting `get`/`list` on `/users/uid1/lessonStates`.
5. **Identity spoofing on create**: `uid1` creating `/users/uid1/lessonStates/lesson-1` with `ownerId: "uid2"`.
6. **Shadow field injection on profile create**: Adding `isAdmin: true` to `/users/uid1`.
7. **Shadow field injection on lesson update**: Adding `unlockedAll: true` to `/users/uid1/lessonStates/lesson-1`.
8. **Immutable field mutation**: Updating `createdAt` or `ownerId` on an existing `lessonStates` document.
9. **Client timestamp forgery**: Setting `updatedAt` to a client-chosen timestamp instead of `request.time`.
10. **Path ID poisoning**: Using invalid `lessonId` such as `lesson-99` or a 200-character junk ID.
11. **Array overflow / DoW**: Supplying `customLabels` with > 120 items or non-map elements.
12. **Orphaned subcollection write**: Writing `/users/uid1/lessonStates/lesson-1` when parent `/users/uid1` does not exist.
