# Member 3 AI use record

## Session starting 21 November 2026

Tool: Codex assistant. Purpose: inspect the assignment and repository, help implement and
debug Member 3's browser, accessibility and defensive security contribution, and explain it
for the viva. User prompt: the full Member 3 request in this conversation, including the
requirement to read both project briefs, run the real application first, collect genuine
evidence, and leave Git commands to the user. Retain/export this conversation with the
submission's private working records to preserve the exact prompt and follow-up prompts.

The assistant read both PDFs through pypdf, read repository instructions, inspected Docker,
frontend and Playwright configuration, checked branch/commit using read-only Git commands,
and inspected allocation/completion source. It substantially drafted the team harness,
fixtures, browser cases, assessment scripts and documentation, and implemented the three-file
image alternative-text change. It executed the local application, browser checks, scans,
audits, formatting and type checks through the recorded tools. This is substantial AI
assistance, not spelling-only assistance. No result is attributed to human review until
Member 3 performs it.

## Assisted decisions, verification and corrections

| Assisted work | Evidence/review used | Corrections and limits |
| --- | --- | --- |
| Derive use cases and assertions | Assignment, live workflows, baseline serializer/model/worker source | Completion acceptance can be asynchronous; stock splitting requires checking all related rows |
| Build isolated local environment | Upstream Docker recipe and locked requirements, live container/package inventory | Move writable data outside read-only source; retain failures instead of hiding setup problems |
| Shared browser harness | Actual operator/reviewer sessions, unique seed IDs, recorded cleanup results | Replace unstable form-login preparation with normal allauth session setup; no mocks or administrator workflow actor |
| Input and keyboard automation | Actual accessibility snapshots and recorded normal input events | Correct menu/switch names and numeric interaction; keep submitted-quantity and persisted-state assertions |
| Accessibility screen change | Before/after Lighthouse and full axe reports, TypeScript and Biome | Add alt to both wrapper contracts; keep remaining violations and manual checks explicit |
| Security assessment | Normal allowed/denied actions, cookie attributes, runtime settings, passive proxy history | Separate localhost HTTP/debug observations from production claims; narrow scan scope after expensive Vite-module scanning |
| Audit triage | Raw Yarn/pip-audit output, exact runtime package and native-client versions, primary advisories where available | Deduplicate repeated paths; disclose missing primary advisory confirmation and unproven reachability |
| Report and monitoring | Raw execution outputs and source hashes | Do not invent human effort, historical weekly updates, teammate results or GitHub lifecycle records |

The exact conversation remains the authoritative full prompt/tool history. The retained
[prompt record](docs/ai-prompts.md) transcribes the substantive user requests with readable
line breaks. Member 3 should retain/export the original conversation privately for any
assessment request for exact formatting and intermediate prompts.

Member 3 review required before submission: read all generated code and prose, rerun the
documented commands, verify report links and assertions, explain each test in their own words,
and record corrections here. AI assistance does not substitute for individual understanding.

Human review status: not yet supplied. Human effort, final authorship declarations, any
independent rerun and viva rehearsal must be recorded by Member 3 rather than attributed
to them by the assistant. No external publication or Git action has been performed.

The evidence preflight found generated synthetic passwords in three old interrupted-run
Playwright error-context snapshots. The assistant preserved unedited originals under ignored
`.runtime/evidence-originals`, produced explicitly marked public redactions and recorded
before/after hashes in `evidence/checks/credential-redaction-01.json`. Test statuses, errors
and measured outcomes were not changed. The repeated privacy/link preflight passed.
