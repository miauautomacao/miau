-- Miau: schema de pedidos (equivale a uma migração Alembic 0018).
-- Segue as convenções do banco: uuid, tenant_id sem FK entre módulos,
-- valores em centavos, nomes pk_/ix_/uq_/fk_/ck_ e timestamps com fuso.
-- Contato e item ficam como "foto" no momento do pedido (nome, telefone, preço),
-- como messaging.conversations já faz com contact_name/contact_phone.

begin;

create schema if not exists orders;

create table orders.orders (
    id uuid not null default gen_random_uuid(),
    tenant_id uuid not null,
    number integer not null,
    channel varchar(32) not null,
    status varchar(32) not null default 'new',
    contact_id uuid,
    contact_name varchar(255),
    contact_phone varchar(32) not null,
    conversation_id uuid,
    payment_method varchar(32),
    total_cents integer not null default 0,
    note varchar(1000),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint pk_orders primary key (id),
    constraint uq_orders_tenant_id_number unique (tenant_id, number),
    constraint ck_orders_status check (status in ('new', 'preparing', 'shipped', 'delivered', 'canceled')),
    constraint ck_orders_total_cents check (total_cents >= 0)
);

create index ix_orders_orders_tenant_id on orders.orders (tenant_id);
create index ix_orders_tenant_created_at on orders.orders (tenant_id, created_at desc);
create index ix_orders_tenant_status on orders.orders (tenant_id, status);

create table orders.order_items (
    id uuid not null default gen_random_uuid(),
    tenant_id uuid not null,
    order_id uuid not null,
    item_id uuid,
    name varchar(255) not null,
    quantity integer not null,
    unit_price_cents integer not null,
    created_at timestamptz not null default now(),
    constraint pk_order_items primary key (id),
    constraint fk_order_items_order_id_orders foreign key (order_id) references orders.orders (id) on delete cascade,
    constraint ck_order_items_quantity check (quantity > 0),
    constraint ck_order_items_unit_price_cents check (unit_price_cents >= 0)
);

create index ix_orders_order_items_tenant_id on orders.order_items (tenant_id);
create index ix_orders_order_items_order_id on orders.order_items (order_id);

-- O backend acessa pela conexão direta (dono das tabelas). RLS ligado sem
-- políticas bloqueia qualquer acesso pela API pública do Supabase.
alter table orders.orders enable row level security;
alter table orders.order_items enable row level security;

commit;
