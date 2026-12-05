-- =====================================================================
-- Migration 2 — Sécurité par ligne (RLS) (étape 8)
-- Règle : le public LIT le contenu publié ; seule l'administratrice ÉCRIT.
-- Le public peut ENVOYER un message, jamais le LIRE.
-- =====================================================================

-- ---------- Fonction est_admin() ----------
-- Vrai seulement si la personne connectée est l'administratrice (pas « n'importe qui de connecté »).
-- « security definer » : la fonction peut lire la table administratrice, que personne d'autre ne voit.
create or replace function public.est_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.administratrice where user_id = (select auth.uid())
  );
$$;

revoke all on function public.est_admin() from public;
grant execute on function public.est_admin() to anon, authenticated;

-- ---------- RLS activée sur TOUTES les tables ----------
alter table public.administratrice enable row level security;
alter table public.profil enable row level security;
alter table public.cartes_hero enable row level security;
alter table public.chiffres_cles enable row level security;
alter table public.atouts enable row level security;
alter table public.centres_interet enable row level security;
alter table public.categories_competences enable row level security;
alter table public.competences enable row level security;
alter table public.projets enable row level security;
alter table public.images_projets enable row level security;
alter table public.experiences enable row level security;
alter table public.annees_parcours enable row level security;
alter table public.scenes_parcours enable row level security;
alter table public.images_scenes enable row level security;
alter table public.liens_sociaux enable row level security;
alter table public.messages enable row level security;
alter table public.apparence enable row level security;
alter table public.seo enable row level security;
alter table public.textes_sections enable row level security;

-- ---------- Administratrice : aucun accès depuis le site ----------
-- (aucune règle = tout est refusé ; seule est_admin() la consulte)
revoke all on public.administratrice from anon, authenticated;

-- ---------- Contenu toujours public ----------
-- Pour chaque table : lecture pour tout le monde, écriture pour l'administratrice seulement.
do $$
declare
  t text;
begin
  foreach t in array array[
    'profil', 'cartes_hero', 'chiffres_cles', 'atouts', 'centres_interet',
    'categories_competences', 'competences', 'experiences',
    'annees_parcours', 'scenes_parcours', 'images_scenes',
    'liens_sociaux', 'apparence', 'seo', 'textes_sections'
  ]
  loop
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
    execute format(
      'create policy "Lecture publique" on public.%I for select to anon, authenticated using (true)', t);
    execute format(
      'create policy "Ajout par l''administratrice" on public.%I for insert to authenticated with check ((select public.est_admin()))', t);
    execute format(
      'create policy "Modification par l''administratrice" on public.%I for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()))', t);
    execute format(
      'create policy "Suppression par l''administratrice" on public.%I for delete to authenticated using ((select public.est_admin()))', t);
  end loop;
end
$$;

-- ---------- Projets : un projet masqué n'est JAMAIS visible du public ----------
grant select on public.projets, public.images_projets to anon, authenticated;
grant insert, update, delete on public.projets, public.images_projets to authenticated;

create policy "Lecture des projets publiés" on public.projets
  for select to anon, authenticated
  using (publie or (select public.est_admin()));
create policy "Ajout par l'administratrice" on public.projets
  for insert to authenticated with check ((select public.est_admin()));
create policy "Modification par l'administratrice" on public.projets
  for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()));
create policy "Suppression par l'administratrice" on public.projets
  for delete to authenticated using ((select public.est_admin()));

-- Les photos d'un projet masqué sont masquées aussi
create policy "Lecture des images de projets publiés" on public.images_projets
  for select to anon, authenticated
  using (
    exists (select 1 from public.projets p where p.id = projet_id and p.publie)
    or (select public.est_admin())
  );
create policy "Ajout par l'administratrice" on public.images_projets
  for insert to authenticated with check ((select public.est_admin()));
create policy "Modification par l'administratrice" on public.images_projets
  for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()));
create policy "Suppression par l'administratrice" on public.images_projets
  for delete to authenticated using ((select public.est_admin()));

-- ---------- Messages : le public envoie, seule l'administratrice lit ----------
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;

-- Un visiteur ne peut créer qu'un message « non lu », daté de maintenant
-- (les limites de longueur sont déjà vérifiées par les contraintes de la table)
create policy "Envoi d'un message par le public" on public.messages
  for insert to anon, authenticated
  with check (lu = false and cree_le >= now() - interval '1 minute');
create policy "Lecture par l'administratrice" on public.messages
  for select to authenticated using ((select public.est_admin()));
create policy "Marquer comme lu par l'administratrice" on public.messages
  for update to authenticated using ((select public.est_admin())) with check ((select public.est_admin()));
create policy "Suppression par l'administratrice" on public.messages
  for delete to authenticated using ((select public.est_admin()));
