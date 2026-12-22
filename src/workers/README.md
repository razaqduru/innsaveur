# InnSaveur Web Workers

This directory contains background workers.

## Files

- search.worker.ts: Performs simple text filtering.
- data.worker.ts: Performs basic data processing.
- types.ts: Defines worker messages.
- workerFactory.ts: Creates worker instances.

## Important

Workers run separately from the main browser thread.
They communicate through postMessage and message events.

Always terminate workers when they are no longer needed.
Use workers only when background processing provides a real benefit.
