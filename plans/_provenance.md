# Audit provenance

- Canon: `public-2026.11.06-1`, index checksum `2ff9cedd3abd8868acb8ea7c4fffa3b32cd6ed6971788ad3aca4a1a8d19ab78f`, from `https://oleg.design/unslop/mcp` (remote, not a local store).
- Topics requested: copy, interface, process. Not requested: none. Bytes received: 62,724 of 62,724.
- Coverage: every canon rule in this run is `judgement`. No detector bindings exist for this checksum, so no rule counts as machine-checked.
- Detector: unslop 1.0.3 `scripts/detect.mjs`, 46 raw findings, reported as detector findings only.
- Audited at commit `4224e8a` on 2026-11-30.
- Scope: `apps/web` (the public site) in full. `apps/admin` is a local-only tool and was checked for tokens only.
