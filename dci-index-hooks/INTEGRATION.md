# Integration

Call site status: NOT WIRED.

Intended guarded line, not applied:

```
void emitEarn({ platform_id: "openhood", action_id: "repair_order_marked_up", weight_ref: "FOUNDER_FILL", subject_ref: subjectRef, idempotency_key: idempotencyKey });
```

The function returns immediately while DCI_EARN_ENABLED is off, so the line would not network and would not write.

Step 0 file check:

- `apps/native/src/api/dtc.ts` (file) exists on main. Intended host for one guarded line. NOT WIRED.
- `apps/native/src/screens/BayScreen.tsx` (file) exists on main. Intended host for one guarded line. NOT WIRED.
- `src/app` (dir) exists on main. Intended host for one guarded line. NOT WIRED.
