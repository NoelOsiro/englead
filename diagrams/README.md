# Diagrams

Animated diagrams on the public pages are generated with SeeCode from the JSON specs in this folder.
Each spec writes its HTML to `public/diagrams/`, which the pages embed in an iframe.

Brand used: paper `#f9f9fb`, ink `#0f1729`, accent `#173a8c`, link `#1d7267` (font: Inter).

To change a diagram, edit its spec and re-render:

```bash
SC="node <seecode skill folder>/scripts/seecode.mjs"
$SC render diagrams/platform-architecture.json
```

| Spec | Used on |
|---|---|
| platform-architecture | /platform |
| how-it-works | /how-it-works |
| ledger-lifecycle | /cpd-ledger |
| streams-structure | /streams |
| content-approval | /for-institutions |
| roadmap | /roadmap |
| platform-layers | /platform |
| integrations | /platform |
| member-strengths | /insights |
| cpd-effort | /insights |

Keep the roadmap diagram in step with the Live and Planned lists on `/roadmap`.
