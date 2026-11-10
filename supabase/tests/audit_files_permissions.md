# Saved audit files — permission check record
Run 2026-11-10 through the database SQL tool as a single block that ends in RAISE EXCEPTION, so every change rolls back.
Fictional users: workspace A owner, A viewer, workspace B owner, a public-procedure author. Result: 22/22 PASS.
Checks: other workspace private rejected; in-review public rejected; unreviewed private needs confirmation; cannot create in another workspace;
repeat request key returns the same file; 3 snapshots stored with source version; source status/version unchanged; snapshots not editable;
no direct engagement insert; partial draft save; incomplete cannot complete; date order enforced; complete setup activates with client;
viewer reads but cannot edit/approve; other workspace sees no clients/programs/items/files and cannot edit file or client;
cannot link another workspace's client; anonymous denied; audit-log entries written.
