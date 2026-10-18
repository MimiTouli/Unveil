-- ============================================================================
-- Unveil : base de données Supabase
-- À coller en entier dans Supabase > SQL Editor > New query > Run.
-- Peut être relancé sans risque (les objets existants sont remplacés ou ignorés).
-- ============================================================================

-- ---------- Tables ----------------------------------------------------------

-- Profil public : seulement ce que les autres ont le droit de voir.
create table if not exists public.profils (
  id uuid primary key references auth.users (id) on delete cascade,
  pseudo text not null default '' check (char_length(pseudo) <= 30),
  presentation text not null default '' check (char_length(presentation) <= 500),
  recherche text not null default '' check (
    recherche in (
      '',
      'Une relation sérieuse',
      'Une relation, sans me précipiter',
      'Des rencontres sans engagement',
      'De l''amitié d''abord',
      'Je ne sais pas encore'
    )
  ),
  precision_recherche text not null default '' check (char_length(precision_recherche) <= 200),
  en_pause boolean not null default false,
  cree_le timestamptz not null default now(),
  maj_le timestamptz not null default now()
);

-- Données privées : visibles uniquement par la personne elle-même.
create table if not exists public.comptes_prives (
  user_id uuid primary key references auth.users (id) on delete cascade,
  date_naissance date not null,
  reponses jsonb not null default '{}'::jsonb,
  reglages jsonb not null default '{}'::jsonb,
  cree_le timestamptz not null default now()
);

-- Demandes d'intérêt. Un refus reste privé : la personne qui a envoyé la demande
-- ne le voit jamais (voir la politique de lecture plus bas).
create table if not exists public.interets (
  id uuid primary key default gen_random_uuid(),
  de uuid not null references auth.users (id) on delete cascade,
  vers uuid not null references auth.users (id) on delete cascade,
  statut text not null default 'en_attente' check (statut in ('en_attente', 'acceptee', 'refusee')),
  cree_le timestamptz not null default now(),
  repondu_le timestamptz,
  unique (de, vers),
  check (de <> vers)
);
create index if not exists interets_vers_idx on public.interets (vers, statut);

-- Messages : uniquement possibles dans une demande acceptée.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  interet_id uuid not null references public.interets (id) on delete cascade,
  auteur uuid not null references auth.users (id) on delete cascade,
  texte text not null check (char_length(texte) between 1 and 2000),
  cree_le timestamptz not null default now()
);
create index if not exists messages_fil_idx on public.messages (interet_id, cree_le);

-- Blocages : la personne bloquée n'en est jamais informée.
create table if not exists public.blocages (
  de uuid not null references auth.users (id) on delete cascade,
  vers uuid not null references auth.users (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (de, vers),
  check (de <> vers)
);

-- Profils passés dans « Découvrir » (privé, ne prévient personne).
create table if not exists public.vus (
  de uuid not null references auth.users (id) on delete cascade,
  vers uuid not null references auth.users (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (de, vers)
);

-- Signalements : lisibles seulement par l'équipe (depuis le tableau de bord Supabase).
create table if not exists public.signalements (
  id uuid primary key default gen_random_uuid(),
  de uuid references auth.users (id) on delete set null,
  vers uuid references auth.users (id) on delete set null,
  interet_id uuid references public.interets (id) on delete set null,
  motif text not null check (motif in ('harcelement', 'faux_profil', 'contenu_inapproprie', 'mineur', 'autre')),
  detail text not null default '' check (char_length(detail) <= 1000),
  traite boolean not null default false,
  cree_le timestamptz not null default now()
);

-- ---------- Fonctions utilitaires (sécurité) -------------------------------

-- Vrai si l'une des deux personnes a bloqué l'autre.
create or replace function public.sont_bloques(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.blocages
    where (de = a and vers = b) or (de = b and vers = a)
  );
$$;

-- Vrai si le profil est assez complet pour être montré aux autres.
create or replace function public.profil_complet(p uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profils
    where id = p and pseudo <> '' and presentation <> '' and recherche <> ''
  );
$$;

-- ---------- Création de compte : âge minimum 18 ans ------------------------

create or replace function public.nouveau_compte()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  naissance date;
begin
  begin
    naissance := (new.raw_user_meta_data ->> 'date_naissance')::date;
  exception when others then
    naissance := null;
  end;

  if naissance is null
     or naissance < date '1900-01-01'
     or naissance > (current_date - interval '18 years')::date then
    raise exception 'Unveil est réservé aux personnes de 18 ans ou plus.';
  end if;

  insert into public.profils (id) values (new.id);
  insert into public.comptes_prives (user_id, date_naissance) values (new.id, naissance);
  return new;
end;
$$;

drop trigger if exists apres_creation_compte on auth.users;
create trigger apres_creation_compte
  after insert on auth.users
  for each row execute function public.nouveau_compte();

-- Met à jour la date de modification du profil.
create or replace function public.maj_profil()
returns trigger
language plpgsql
as $$
begin
  new.maj_le = now();
  return new;
end;
$$;

drop trigger if exists profils_maj on public.profils;
create trigger profils_maj
  before update on public.profils
  for each row execute function public.maj_profil();

-- ---------- Sécurité par ligne (RLS) ---------------------------------------

alter table public.profils enable row level security;
alter table public.comptes_prives enable row level security;
alter table public.interets enable row level security;
alter table public.messages enable row level security;
alter table public.blocages enable row level security;
alter table public.vus enable row level security;
alter table public.signalements enable row level security;

-- Profils : le sien, plus ceux avec qui il existe une demande visible (jamais un refus).
-- Les profils à découvrir passent par la fonction profils_a_decouvrir ci-dessous.
drop policy if exists "profils_lecture" on public.profils;
create policy "profils_lecture" on public.profils for select to authenticated
  using (
    id = auth.uid()
    or exists (
      select 1 from public.interets i
      where i.statut <> 'refusee'
        and ((i.de = auth.uid() and i.vers = profils.id)
          or (i.vers = auth.uid() and i.de = profils.id))
    )
  );

drop policy if exists "profils_modification" on public.profils;
create policy "profils_modification" on public.profils for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Données privées : lecture et modification par soi seulement.
drop policy if exists "prive_lecture" on public.comptes_prives;
create policy "prive_lecture" on public.comptes_prives for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "prive_modification" on public.comptes_prives;
create policy "prive_modification" on public.comptes_prives for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Demandes : on voit les siennes, jamais un refus. Création et réponse via les fonctions.
drop policy if exists "interets_lecture" on public.interets;
create policy "interets_lecture" on public.interets for select to authenticated
  using ((de = auth.uid() or vers = auth.uid()) and statut <> 'refusee');

-- Messages : lecture et envoi seulement dans une demande acceptée, sans blocage.
drop policy if exists "messages_lecture" on public.messages;
create policy "messages_lecture" on public.messages for select to authenticated
  using (
    exists (
      select 1 from public.interets i
      where i.id = messages.interet_id
        and i.statut = 'acceptee'
        and (i.de = auth.uid() or i.vers = auth.uid())
    )
  );

drop policy if exists "messages_envoi" on public.messages;
create policy "messages_envoi" on public.messages for insert to authenticated
  with check (
    auteur = auth.uid()
    and exists (
      select 1 from public.interets i
      where i.id = messages.interet_id
        and i.statut = 'acceptee'
        and (i.de = auth.uid() or i.vers = auth.uid())
        and not public.sont_bloques(i.de, i.vers)
    )
  );

-- Blocages : chacun gère les siens.
drop policy if exists "blocages_lecture" on public.blocages;
create policy "blocages_lecture" on public.blocages for select to authenticated
  using (de = auth.uid());

drop policy if exists "blocages_ajout" on public.blocages;
create policy "blocages_ajout" on public.blocages for insert to authenticated
  with check (de = auth.uid());

drop policy if exists "blocages_retrait" on public.blocages;
create policy "blocages_retrait" on public.blocages for delete to authenticated
  using (de = auth.uid());

-- Profils passés : privé.
drop policy if exists "vus_lecture" on public.vus;
create policy "vus_lecture" on public.vus for select to authenticated
  using (de = auth.uid());

drop policy if exists "vus_ajout" on public.vus;
create policy "vus_ajout" on public.vus for insert to authenticated
  with check (de = auth.uid());

drop policy if exists "vus_retrait" on public.vus;
create policy "vus_retrait" on public.vus for delete to authenticated
  using (de = auth.uid());

-- Signalements : on peut en créer, jamais en lire.
drop policy if exists "signalements_ajout" on public.signalements;
create policy "signalements_ajout" on public.signalements for insert to authenticated
  with check (de = auth.uid());

-- Aucun accès pour les visiteurs non connectés.
revoke all on all tables in schema public from anon;

-- ---------- Fonctions appelées par l'application ---------------------------

-- Profils proposés dans « Découvrir » : ni soi-même, ni déjà vus, ni déjà en relation,
-- ni bloqués, ni en pause, ni incomplets. Ne renvoie que des champs publics.
create or replace function public.profils_a_decouvrir(limite int default 20)
returns table (id uuid, pseudo text, presentation text, recherche text, precision_recherche text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.pseudo, p.presentation, p.recherche, p.precision_recherche
  from public.profils p
  where auth.uid() is not null
    and public.profil_complet(auth.uid())
    and p.id <> auth.uid()
    and not p.en_pause
    and p.pseudo <> '' and p.presentation <> '' and p.recherche <> ''
    and not exists (
      select 1 from public.interets i
      where (i.de = auth.uid() and i.vers = p.id) or (i.de = p.id and i.vers = auth.uid())
    )
    and not exists (select 1 from public.vus v where v.de = auth.uid() and v.vers = p.id)
    and not public.sont_bloques(auth.uid(), p.id)
  order by random()
  limit greatest(1, least(limite, 50));
$$;

-- Manifester son intérêt (30 par jour au maximum, pour limiter les abus).
create or replace function public.manifester_interet(cible uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  moi uuid := auth.uid();
begin
  if moi is null then
    raise exception 'Connexion requise.';
  end if;
  if cible is null or cible = moi then
    raise exception 'Demande impossible.';
  end if;
  if not public.profil_complet(moi) then
    raise exception 'Complète ton profil avant de manifester ton intérêt.';
  end if;
  if not exists (select 1 from public.profils where id = cible and not en_pause) then
    raise exception 'Ce profil n''est plus disponible.';
  end if;
  if public.sont_bloques(moi, cible) then
    raise exception 'Ce profil n''est plus disponible.';
  end if;
  if exists (
    select 1 from public.interets
    where (de = moi and vers = cible) or (de = cible and vers = moi)
  ) then
    raise exception 'Une demande existe déjà avec cette personne.';
  end if;
  if (select count(*) from public.interets where de = moi and cree_le > now() - interval '1 day') >= 30 then
    raise exception 'Tu as atteint la limite de 30 demandes par jour. Reviens demain.';
  end if;

  insert into public.interets (de, vers) values (moi, cible);
end;
$$;

-- Répondre à une demande reçue. Un refus ne prévient jamais l'expéditeur.
create or replace function public.repondre_interet(demande uuid, accepter boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  moi uuid := auth.uid();
  modifiees int;
begin
  if moi is null then
    raise exception 'Connexion requise.';
  end if;

  update public.interets
  set statut = case when accepter then 'acceptee' else 'refusee' end,
      repondu_le = now()
  where id = demande and vers = moi and statut = 'en_attente';

  get diagnostics modifiees = row_count;
  if modifiees = 0 then
    raise exception 'Demande introuvable.';
  end if;
end;
$$;

-- Liste des conversations (demandes acceptées) avec le dernier message.
create or replace function public.mes_conversations()
returns table (
  interet_id uuid,
  autre_id uuid,
  pseudo text,
  recherche text,
  dernier_texte text,
  dernier_le timestamptz
)
language sql
stable
security invoker
set search_path = ''
as $$
  select i.id, p.id, p.pseudo, p.recherche, m.texte, coalesce(m.cree_le, i.repondu_le)
  from public.interets i
  join public.profils p on p.id = case when i.de = auth.uid() then i.vers else i.de end
  left join lateral (
    select texte, cree_le from public.messages
    where interet_id = i.id
    order by cree_le desc
    limit 1
  ) m on true
  where i.statut = 'acceptee' and (i.de = auth.uid() or i.vers = auth.uid())
  order by coalesce(m.cree_le, i.repondu_le) desc;
$$;

-- Suppression définitive du compte et de toutes les données liées.
create or replace function public.supprimer_mon_compte()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Connexion requise.';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

-- Seules les personnes connectées peuvent appeler ces fonctions.
revoke execute on function public.profils_a_decouvrir(int) from public, anon;
revoke execute on function public.manifester_interet(uuid) from public, anon;
revoke execute on function public.repondre_interet(uuid, boolean) from public, anon;
revoke execute on function public.mes_conversations() from public, anon;
revoke execute on function public.supprimer_mon_compte() from public, anon;
revoke execute on function public.sont_bloques(uuid, uuid) from public, anon;
revoke execute on function public.profil_complet(uuid) from public, anon;
grant execute on function public.profils_a_decouvrir(int) to authenticated;
grant execute on function public.manifester_interet(uuid) to authenticated;
grant execute on function public.repondre_interet(uuid, boolean) to authenticated;
grant execute on function public.mes_conversations() to authenticated;
grant execute on function public.supprimer_mon_compte() to authenticated;
grant execute on function public.sont_bloques(uuid, uuid) to authenticated;
grant execute on function public.profil_complet(uuid) to authenticated;

-- ---------- Messages en direct ----------------------------------------------

do $$
begin
  alter publication supabase_realtime add table public.messages;
exception
  when duplicate_object then null;
  when undefined_object then null;
end;
$$;
