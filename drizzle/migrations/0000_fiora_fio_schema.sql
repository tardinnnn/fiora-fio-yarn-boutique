
create type public.app_role as enum ('admin','user');
create type public.order_status as enum ('aguardando_pagamento','pagamento_confirmado','em_producao','pronto','enviado','entregue','cancelado');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "own roles readable" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  addresses jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile select" on public.profiles for select to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid());

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  insert into public.user_roles (user_id, role) values (new.id, 'user');
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  emoji text not null default '🧶',
  image_url text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.collections to anon, authenticated;
grant insert, update, delete on public.collections to authenticated;
grant all on public.collections to service_role;
alter table public.collections enable row level security;
create policy "collections public read" on public.collections for select to anon, authenticated using (true);
create policy "collections admin write" on public.collections for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  collection_id uuid references public.collections(id) on delete set null,
  category text not null default 'amigurumi',
  price numeric(10,2) not null,
  promo_price numeric(10,2),
  images text[] not null default '{}',
  availability text not null default 'encomenda',
  stock int not null default 0,
  production_days text not null default '5 a 7 dias úteis',
  size_cm text not null default '',
  materials text not null default 'Fio 100% algodão, enchimento de fibra siliconada',
  options jsonb not null default '{}'::jsonb,
  featured boolean not null default false,
  sold_count int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "products public read" on public.products for select to anon, authenticated using (active or public.has_role(auth.uid(),'admin'));
create policy "products admin write" on public.products for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  kind text not null default 'percent',
  value numeric(10,2) not null,
  valid_until timestamptz,
  usage_limit int,
  used_count int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.coupons to authenticated;
grant all on public.coupons to service_role;
alter table public.coupons enable row level security;
create policy "coupons admin" on public.coupons for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  number serial unique,
  access_token uuid not null default gen_random_uuid(),
  user_id uuid,
  email text not null,
  name text not null,
  phone text not null default '',
  cpf text not null default '',
  address jsonb not null default '{}'::jsonb,
  shipping_method text not null,
  shipping_cost numeric(10,2) not null default 0,
  subtotal numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  coupon_code text,
  payment_method text not null,
  status order_status not null default 'aguardando_pagamento',
  tracking_code text,
  notes text not null default '',
  has_custom_items boolean not null default false,
  mp_payment_id text,
  mp_preference_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "orders own or admin read" on public.orders for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "orders admin update" on public.orders for update to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid,
  name text not null,
  image text not null default '',
  options jsonb not null default '{}'::jsonb,
  unit_price numeric(10,2) not null,
  quantity int not null,
  availability text not null
);
grant select on public.order_items to authenticated;
grant all on public.order_items to service_role;
alter table public.order_items enable row level security;
create policy "items via order" on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.has_role(auth.uid(),'admin'))));

create table public.custom_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null,
  images text[] not null default '{}',
  size text not null default '',
  color text not null default '',
  deadline text not null default '',
  name text not null,
  contact text not null,
  email text not null default '',
  status text not null default 'orcamento_pendente',
  quote_value numeric(10,2),
  payment_url text,
  admin_notes text not null default '',
  created_at timestamptz not null default now()
);
grant insert on public.custom_requests to anon, authenticated;
grant select, update, delete on public.custom_requests to authenticated;
grant all on public.custom_requests to service_role;
alter table public.custom_requests enable row level security;
create policy "anyone can request" on public.custom_requests for insert to anon, authenticated with check (status = 'orcamento_pendente' and quote_value is null and payment_url is null);
create policy "admin manage requests" on public.custom_requests for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin update requests" on public.custom_requests for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin delete requests" on public.custom_requests for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.wishlists (
  user_id uuid not null,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
grant select, insert, delete on public.wishlists to authenticated;
grant all on public.wishlists to service_role;
alter table public.wishlists enable row level security;
create policy "own wishlist" on public.wishlists for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.store_settings (
  id int primary key default 1 check (id = 1),
  free_shipping_threshold numeric(10,2) not null default 250,
  origin_cep text not null default '01001000',
  agenda_open boolean not null default true,
  promo_banner text not null default 'Frete grátis acima de R$ 250 🧶💗',
  whatsapp text not null default '5511999999999',
  updated_at timestamptz not null default now()
);
grant select on public.store_settings to anon, authenticated;
grant update on public.store_settings to authenticated;
grant all on public.store_settings to service_role;
alter table public.store_settings enable row level security;
create policy "settings public read" on public.store_settings for select to anon, authenticated using (true);
create policy "settings admin update" on public.store_settings for update to authenticated using (public.has_role(auth.uid(),'admin'));
insert into public.store_settings (id) values (1);

alter publication supabase_realtime add table public.orders;

create policy "product images public read" on storage.objects for select to anon, authenticated using (bucket_id = 'products');
create policy "product images admin write" on storage.objects for insert to authenticated with check (bucket_id = 'products' and public.has_role(auth.uid(),'admin'));
create policy "product images admin delete" on storage.objects for delete to authenticated using (bucket_id = 'products' and public.has_role(auth.uid(),'admin'));
create policy "custom refs upload" on storage.objects for insert to anon, authenticated with check (bucket_id = 'custom-requests');
create policy "custom refs admin read" on storage.objects for select to authenticated using (bucket_id = 'custom-requests' and public.has_role(auth.uid(),'admin'));

insert into public.collections (slug,name,description,emoji,sort_order) values
('pokemon','Pokémon','Temos que tricotar todos! Seus pokémons favoritos em pontinho baixo.','⚡',1),
('games','Games','Personagens de games pra deixar seu setup mais fofo.','🎮',2),
('animes','Animes','Do seu anime preferido direto pra sua estante.','🌸',3),
('fofurinhas','Fofurinhas','Ursinhos, sapinhos e bichinhos cheios de amor.','🐻',4),
('casa','Casa','Porta-copos, cestinhos e mimos pra casa.','🏡',5),
('acessorios','Acessórios','Bolsas, chaveiros e tiaras pra usar todo dia.','👜',6);

insert into public.products (slug,name,description,collection_id,category,price,promo_price,images,availability,stock,size_cm,options,featured,sold_count) values
('pikachu-amigurumi','Pikachu Amigurumi','O ratinho elétrico mais amado, feito ponto por ponto com bochechinhas bordadas. ⚡💛',(select id from collections where slug='pokemon'),'amigurumi',89.90,null,array['/placeholders/pikachu-amigurumi-1.svg','/placeholders/pikachu-amigurumi-2.svg','/placeholders/pikachu-amigurumi-na-mao.svg'],'pronta',4,'15 cm','{"sizes":[{"label":"Mini","delta":-30},{"label":"Médio","delta":0},{"label":"Grande","delta":40}],"keyring":5}',true,42),
('chaveiro-bulbasaur','Chaveiro Bulbasaur','Um Bulbasaur mini pra te acompanhar em todas as aventuras. 🌱',(select id from collections where slug='pokemon'),'chaveiro',39.90,34.90,array['/placeholders/chaveiro-bulbasaur-1.svg','/placeholders/chaveiro-bulbasaur-2.svg','/placeholders/chaveiro-bulbasaur-na-mao.svg'],'pronta',10,'7 cm','{"keyring":0}',true,58),
('gengar-amigurumi','Gengar Amigurumi','Travessinho e roxinho, perfeito pros fãs do tipo fantasma. 👻',(select id from collections where slug='pokemon'),'amigurumi',99.90,null,array['/placeholders/gengar-amigurumi-1.svg','/placeholders/gengar-amigurumi-2.svg'],'encomenda',0,'18 cm','{"sizes":[{"label":"Médio","delta":0},{"label":"Grande","delta":45}]}',false,17),
('slime-dragon-quest','Slime Fofinho','O slime azulzinho dos games, molinho e sorridente. 💧',(select id from collections where slug='games'),'amigurumi',49.90,null,array['/placeholders/slime-fofinho-1.svg','/placeholders/slime-fofinho-2.svg'],'pronta',6,'9 cm','{"colors":[{"label":"Azul","delta":0},{"label":"Rosa","delta":0},{"label":"Verde","delta":0}],"keyring":5}',true,33),
('creeper-chaveiro','Chaveiro Creeper','Sssss... o creeper mais fofo que você vai ver. 💚',(select id from collections where slug='games'),'chaveiro',34.90,null,array['/placeholders/chaveiro-creeper-1.svg','/placeholders/chaveiro-creeper-2.svg'],'pronta',12,'6 cm','{"keyring":0}',false,29),
('totoro-amigurumi','Totoro Amigurumi','O guardião da floresta, com barriguinha bordada à mão. 🌿',(select id from collections where slug='animes'),'amigurumi',129.90,null,array['/placeholders/totoro-amigurumi-1.svg','/placeholders/totoro-amigurumi-2.svg','/placeholders/totoro-amigurumi-na-mao.svg'],'encomenda',0,'22 cm','{"sizes":[{"label":"Mini","delta":-50},{"label":"Médio","delta":0},{"label":"Grande","delta":60}]}',true,25),
('kirby-amigurumi','Kirby Rosinha','Redondinho, rosinha e pronto pra engolir seu coração. 💗',(select id from collections where slug='games'),'amigurumi',59.90,null,array['/placeholders/kirby-rosinha-1.svg','/placeholders/kirby-rosinha-2.svg'],'pronta',3,'10 cm','{"sizes":[{"label":"Mini","delta":-15},{"label":"Médio","delta":0}],"keyring":5}',true,47),
('ursinho-mel','Ursinho Mel','Um ursinho abraçável com lacinho no pescoço. 🐻🎀',(select id from collections where slug='fofurinhas'),'amigurumi',79.90,69.90,array['/placeholders/ursinho-mel-1.svg','/placeholders/ursinho-mel-2.svg','/placeholders/ursinho-mel-na-mao.svg'],'pronta',5,'20 cm','{"colors":[{"label":"Caramelo","delta":0},{"label":"Creme","delta":0},{"label":"Rosa","delta":5}]}',true,38),
('porta-copos-sapinho','Porta-copos Sapinho (kit 4)','Kit com 4 porta-copos de sapinho pra deixar sua mesa feliz. 🐸',(select id from collections where slug='casa'),'casa',59.90,null,array['/placeholders/porta-copos-sapinho-1.svg','/placeholders/porta-copos-sapinho-2.svg'],'pronta',8,'10 cm (diâmetro)','{}',true,51),
('cestinho-coracao','Cestinho Coração','Cestinho em formato de coração para organizar seus mimos. 💕',(select id from collections where slug='casa'),'casa',49.90,null,array['/placeholders/cestinho-coracao-1.svg','/placeholders/cestinho-coracao-2.svg'],'encomenda',0,'15 x 12 cm','{"colors":[{"label":"Blush","delta":0},{"label":"Sálvia","delta":0},{"label":"Creme","delta":0}]}',false,12),
('bolsa-lua-estrela','Bolsa Lua & Estrela','A bolsa cósmica da Fiora: lua crescente com estrelinhas penduradas. 🌙✨',(select id from collections where slug='acessorios'),'bolsa',169.90,null,array['/placeholders/bolsa-lua-estrela-1.svg','/placeholders/bolsa-lua-estrela-2.svg','/placeholders/bolsa-lua-estrela-na-mao.svg'],'encomenda',0,'25 x 20 cm','{"colors":[{"label":"Azul-noite","delta":0},{"label":"Lilás","delta":0}]}',true,21),
('tiara-orelhinhas','Tiara Orelhinhas de Gato','Tiara com orelhinhas de gatinho para eventos e cosplays. 🐱',(select id from collections where slug='acessorios'),'roupa',44.90,null,array['/placeholders/tiara-orelhinhas-1.svg','/placeholders/tiara-orelhinhas-2.svg'],'pronta',7,'Tamanho único','{"colors":[{"label":"Rosa","delta":0},{"label":"Preto","delta":0},{"label":"Branco","delta":0}]}',false,19);

insert into public.coupons (code, kind, value) values ('BEMVINDA10','percent',10);
