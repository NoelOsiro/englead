-- Phase 1: Learning to Ledger
-- Adds cpd_hours to cards, seeds Contracts & Law stream, course, cards, quizzes.
-- All tables already exist in the linked Supabase project; this file is the
-- canonical migration for version control and new environments.

-- 1) Ensure cpd_hours exists on cards (task: cpd_hours per card)
ALTER TABLE public.cards
  ADD COLUMN IF NOT EXISTS cpd_hours numeric DEFAULT 0;

-- 2) RLS: authenticated members read only approved content
ALTER TABLE public.streams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_reviews ENABLE ROW LEVEL SECURITY;

-- Streams: members read approved; admins/reviewers read all in org
CREATE POLICY IF NOT EXISTS streams_select_approved_member
  ON public.streams
  FOR SELECT
  TO authenticated
  USING (status = 'approved');

CREATE POLICY IF NOT EXISTS streams_select_admin_reviewer_org
  ON public.streams
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid()
        AND p.org_id = streams.org_id
        AND p.role IN ('admin','reviewer')
    )
  );

-- Courses: same pattern
CREATE POLICY IF NOT EXISTS courses_select_approved_member
  ON public.courses
  FOR SELECT
  TO authenticated
  USING (status = 'approved');

CREATE POLICY IF NOT EXISTS courses_select_admin_reviewer_org
  ON public.courses
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid()
        AND p.org_id = courses.org_id
        AND p.role IN ('admin','reviewer')
    )
  );

-- Cards: same pattern
CREATE POLICY IF NOT EXISTS cards_select_approved_member
  ON public.cards
  FOR SELECT
  TO authenticated
  USING (status = 'approved');

CREATE POLICY IF NOT EXISTS cards_select_admin_reviewer_org
  ON public.cards
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid()
        AND p.org_id = cards.org_id
        AND p.role IN ('admin','reviewer')
    )
  );

-- Quiz questions: members read only for approved courses
CREATE POLICY IF NOT EXISTS quiz_questions_select_approved_member
  ON public.quiz_questions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = quiz_questions.course_id
        AND c.status = 'approved'
    )
  );

CREATE POLICY IF NOT EXISTS quiz_questions_select_admin_reviewer_org
  ON public.quiz_questions
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      JOIN public.courses c ON c.id = quiz_questions.course_id
      WHERE p.user_id = auth.uid()
        AND p.org_id = c.org_id
        AND p.role IN ('admin','reviewer')
    )
  );

-- Quiz answers: members read only for approved courses (with question)
CREATE POLICY IF NOT EXISTS quiz_answers_select_approved_member
  ON public.quiz_answers
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.quiz_questions q
      JOIN public.courses c ON c.id = q.course_id
      WHERE q.id = quiz_answers.question_id
        AND c.status = 'approved'
    )
  );

-- Quiz attempts: members manage/view their own; admins/reviewers view org
CREATE POLICY IF NOT EXISTS quiz_attempts_select_own
  ON public.quiz_attempts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS quiz_attempts_insert_own
  ON public.quiz_attempts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS quiz_attempts_select_admin_reviewer_org
  ON public.quiz_attempts
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid()
        AND p.org_id = quiz_attempts.org_id
        AND p.role IN ('admin','reviewer')
    )
  );

-- Content reviews: admins/reviewers manage org; members none
CREATE POLICY IF NOT EXISTS content_reviews_select_admin_reviewer_org
  ON public.content_reviews
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.user_id = auth.uid()
        AND p.org_id = content_reviews.org_id
        AND p.role IN ('admin','reviewer')
    )
  );

-- 3) Seed: Contracts & Law stream (IEK org)
INSERT INTO public.streams (id, org_id, slug, title, description, sort_order, status, version)
SELECT
  gen_random_uuid()::text,
  o.id,
  'contracts-law',
  'Contracts & Law',
  'Engineering contracts, FIDIC, procurement, and dispute resolution under Kenyan and international practice.',
  1,
  'approved',
  1
FROM public.orgs o
WHERE o.slug = 'IEK'
  AND NOT EXISTS (SELECT 1 FROM public.streams s WHERE s.slug = 'contracts-law');

-- Starter course
INSERT INTO public.courses (id, stream_id, org_id, slug, title, summary, pass_mark, cpd_hours, sort_order, status, version)
SELECT
  gen_random_uuid()::text,
  s.id,
  s.org_id,
  'engineering-contracts-101',
  'Engineering Contracts 101',
  'Foundations of engineering contracts: FIDIC forms, scope, variations, payment, and dispute resolution.',
  70,
  4,
  1,
  'approved',
  1
FROM public.streams s
WHERE s.slug = 'contracts-law'
  AND NOT EXISTS (SELECT 1 FROM public.courses c WHERE c.slug = 'engineering-contracts-101');

-- 8 draft cards (realistic Kenyan/international engineering contract concepts)
INSERT INTO public.cards (id, course_id, org_id, sort_order, status, title, body_md, estimated_minutes, cpd_hours, version)
SELECT
  gen_random_uuid()::text,
  c.id,
  c.org_id,
  cs.sort_order,
  'draft',
  cs.title,
  cs.body_md,
  cs.estimated_minutes,
  cs.cpd_hours,
  1
FROM public.courses c
CROSS JOIN (VALUES
  (1, 'FIDIC contract family overview', 'Overview of the FIDIC suite: Red Book (building/engineering), Yellow Book (plant/design-build), Silver Book (EPC/turnkey), and Gold Book (DBO). When each form applies in Kenyan infrastructure procurement.', 15, 0.5),
  (2, 'Scope of work and specifications', 'Defining the scope: Employer’s Requirements, drawings, specifications, and how variations are instructed and priced under the contract.', 20, 0.5),
  (3, 'Payment terms and interim certificates', 'Interim payment applications, certification timelines, retention money, and final payment under local and FIDIC terms.', 20, 0.5),
  (4, 'Delays and extension of time', 'EoT entitlement events, notice requirements, concurrent delay, and liquidated damages for late completion.', 20, 0.5),
  (5, 'Variations and changes', 'How variations are instructed, valued, and agreed; proportionality; and dayworks.', 15, 0.5),
  (6, 'Defects liability and retention', 'Defects Notification Period, taking-over certificate, performance security, and release of retention.', 15, 0.5),
  (7, 'Dispute resolution: DAB and arbitration', 'Dispute Adjudication Board referral, appointment, decision, and escalation to arbitration or courts under Kenyan law.', 20, 0.5),
  (8, 'Health, safety and environmental compliance', 'Site HSE obligations, incident reporting, NEMA compliance, and contractor responsibility for safe working.', 15, 0.5)
) AS cs(sort_order, title, body_md, estimated_minutes, cpd_hours)
WHERE NOT EXISTS (SELECT 1 FROM public.cards c2 WHERE c2.course_id = c.id AND c2.title = cs.title);

-- Quiz questions tied to cards/course
INSERT INTO public.quiz_questions (id, course_id, org_id, prompt, options, sort_order)
SELECT
  gen_random_uuid()::text,
  c.id,
  c.org_id,
  qq.prompt,
  qq.options,
  qq.sort_order
FROM public.courses c
CROSS JOIN (VALUES
  (1, 'Which FIDIC book is typically used for building and engineering works executed under unit-rate contracts?',
   '["Red Book","Yellow Book","Silver Book","Gold Book"]'::jsonb, 1),
  (2, 'What document defines the Employer’s Requirements in an engineering contract?',
   '["Drawings","Specifications","Employer’s Requirements","Contract Agreement"]'::jsonb, 2),
  (3, 'Who issues the interim payment certificate under standard contract terms?',
   '["Contractor","Engineer","Employer","Quantity Surveyor"]'::jsonb, 3),
  (4, 'What is liquidated damages intended to cover?',
   '["Contractor profit","Employer’s actual loss from late completion","Variation costs","Defects rectification"]'::jsonb, 4),
  (5, 'What is the first formal step in resolving a dispute under FIDIC?',
   '["Arbitration","Court litigation","Dispute Adjudication Board (DAB)","Direct negotiation"]'::jsonb, 5)
) AS qq(sort_order, prompt, options)
WHERE NOT EXISTS (SELECT 1 FROM public.quiz_questions q2 WHERE q2.course_id = c.id AND q2.prompt = qq.prompt);

-- Correct answers: correct_option_id stores the correct answer text
INSERT INTO public.quiz_answers (id, question_id, org_id, correct_option_id, explanation)
SELECT
  gen_random_uuid()::text,
  q.id,
  q.org_id,
  ca.correct_text,
  ca.explanation
FROM public.quiz_questions q
JOIN (
  VALUES
    ('Which FIDIC book is typically used for building and engineering works executed under unit-rate contracts?', 'Red Book', 'Red Book is the unit-rate building/engineering default.'),
    ('What document defines the Employer’s Requirements in an engineering contract?', 'Employer’s Requirements', 'Employer’s Requirements define scope and performance criteria.'),
    ('Who issues the interim payment certificate under standard contract terms?', 'Engineer', 'The Engineer certifies interim payments.'),
    ('What is liquidated damages intended to cover?', 'Employer’s actual loss from late completion', "LDs cover the Employer’s loss from late completion."),
    ('What is the first formal step in resolving a dispute under FIDIC?', 'Dispute Adjudication Board (DAB)', 'FIDIC refers disputes first to a Dispute Adjudication Board.')
) AS ca(prompt, correct_text, explanation)
  ON q.prompt = ca.prompt
WHERE NOT EXISTS (SELECT 1 FROM public.quiz_answers qa2 WHERE qa2.question_id = q.id);
