# Migrations

The database schema (Phases 0 to 2) was applied to the Supabase project through its migration history
(`phase0_*`, `phase1_*`, `phase2_*`, `fix_drop_conflicting_repo_policies`). To bring that history into this repo:

```bash
npx supabase link --project-ref <project-ref>
npx supabase db pull
```

**Do not re-add the old `20240101000000_phase1_learning_to_ledger.sql`.** It was removed because it:

- used `CREATE POLICY IF NOT EXISTS`, which is not valid Postgres syntax;
- let any signed-in member read `quiz_answers` (the correct answers) and insert their own `quiz_attempts`;
- added permissive SELECT policies that bypassed the parent-approved checks and the org filter;
- seeded with text ids and `orgs.slug = 'IEK'`, which does not match the schema (uuid ids, slug `iek`).

Quizzes are graded only by the `submit_quiz` RPC, which also credits CPD.
