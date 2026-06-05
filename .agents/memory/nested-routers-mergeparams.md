---
name: Express nested routers with mergeParams
description: Nested Express routers must use mergeParams:true to access parent route params
---

# Express Nested Routers: mergeParams

## Rule

When a nested Express router needs access to URL params from a parent route (e.g. `:requestId` in `/requests/:requestId/quotes`), the child router must be created with `{ mergeParams: true }`:

```typescript
const router = Router({ mergeParams: true });
// Now req.params.requestId is accessible
```

**Why:** By default, Express child routers do not inherit params from parent routes. Without `mergeParams: true`, `req.params.requestId` is undefined inside the child router even though it appears in the parent's mount path.

**How to apply:** Any time a router is mounted under a path with `:param` and the router's handlers need to read that param, add `mergeParams: true` to the `Router()` constructor.
