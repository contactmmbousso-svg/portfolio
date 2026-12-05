-- =====================================================================
-- Étape 9 : la table « experiences » accepte aussi le type « evenement »
-- (ex. le Hackathon ADEPME), en plus de « experience » et « formation ».
-- =====================================================================
alter table public.experiences drop constraint if exists experiences_type_check;
alter table public.experiences
  add constraint experiences_type_check check (type in ('experience', 'formation', 'evenement'));
