# Firebase Security Specification

## 1. Data Invariants
- A user's tasks, goals, and habits must reside strictly within their own user subcollection (`/users/{userId}/...`).
- A user cannot modify tasks, goals, or habits belonging to another user.
- Any write operation on a user's collection must verify that the target `userId` in the path matches the authenticated user's `uid`.
- Timestamp fields `createdAt` and `updatedAt` must be set via server time (`request.time`).
- Core fields like `title`, `deadline`, and `completed` must be typed correctly.

## 2. The "Dirty Dozen" Malicious Payloads

1. **Identity Theft Create**: An authenticated user `user_A` attempts to create a task in `user_B`'s path.
2. **Identity Spoofing Create**: User tries to create a task where `ownerId` or path contains a different ID.
3. **Ghost Fields Update**: Injecting random fields like `{ "isVerified": true, "superAdmin": true }` to bypass schema validation.
4. **ID Poisoning Attack**: Passing a giant ID string containing malicious symbols to target document operations.
5. **Timestamp Hijacking**: Providing client-calculated timestamps for `createdAt` and `updatedAt`.
6. **Self-Elevated Status**: Modifying habits' `streak` to a negative or huge number.
7. **Type Mismatch Injection**: Setting a task `difficulty` as a string (`"very hard"`) instead of an integer.
8. **Malicious Enum Option**: Submitting a task with `importance` set to `"Critical"`.
9. **Illegal Milestone Update**: Overwriting milestones in a goal with empty arrays or invalid formats.
10. **Admin Claim Simulation**: Attempting to bypass checks by modifying profile settings to fake administrative roles.
11. **Negative Effort Limit**: Setting `estimatedEffort` to a negative value or zero to break diagnostics.
12. **Bypassing Verification**: Writing to a user collection with an unverified email token when verification is required.

## 3. Test Runner
Below is a standard specification of rules tests. Due to container constraints, we run validation via the compiler and direct deployment, but we document the test logic here for compliance with the Security Specs mandate.
