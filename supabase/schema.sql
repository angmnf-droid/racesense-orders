create extension if not exists "pgcrypto";

create table orders (
  id             uuid primary key default gen_random_uuid(),
  order_number   text unique not null,
  client_token   text not null,
  customer_name  text not null,
  customer_phone text,
  customer_email text,
  product        text,
  request_notes  text,
  status         text not null default 'ricevuto',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index orders_order_number_idx on orders(order_number);

create table messages (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references orders(id) on delete cascade,
  sender     text not null check (sender in ('admin','cliente')),
  body       text,
  image_url  text,
  decision   text check (decision in ('confermato','modifica_richiesta')),
  created_at timestamptz not null default now()
);

create index messages_order_id_idx on messages(order_id, created_at);

create table access_tokens (
  token      text primary key,
  order_id   uuid not null references orders(id) on delete cascade,
  expires_at timestamptz not null,
  used_at    timestamptz,
  created_at timestamptz default now()
);

create index access_tokens_order_idx on access_tokens(order_id);

alter table orders enable row level security;
alter table messages enable row level security;
alter table access_tokens enable row level security;

insert into storage.buckets (id, name, public) values ('order-photos','order-photos', true)
on conflict do nothing;

create or replace function touch_updated_at() returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger orders_touch before update on orders
for each row execute function touch_updated_at();
