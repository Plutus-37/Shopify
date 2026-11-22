-- Schéma de départ (Supabase / Postgres)
create table business (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  cercle text not null,          -- produits_digitaux | commerce | services | media | transverse | centre
  parent_id uuid references business(id),
  statut text default 'actif',   -- actif | dormant
  created_at timestamptz default now()
);
create table transactions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references business(id),
  date date not null,
  type text not null,            -- vente | depense
  montant numeric(12,2) not null,
  libelle text,
  source text                    -- shopify | vinted_email | stripe | manuel
);
create table contenus (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references business(id),
  compte text, plateforme text, script text,
  statut text default 'idee',    -- idee | script | produit | valide | publie
  publie_le timestamptz, vues int, clics int, conversions int
);
create table rapports (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references business(id),
  periode text, url_pdf text, created_at timestamptz default now()
);
