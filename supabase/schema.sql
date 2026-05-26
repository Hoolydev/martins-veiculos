create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  cpf text,
  rg text,
  phone text,
  whatsapp text,
  email text,
  address text,
  city text,
  state text,
  zip_code text,
  reference_1_name text,
  reference_1_phone text,
  reference_1_relationship text,
  reference_2_name text,
  reference_2_phone text,
  reference_2_relationship text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  brand text not null,
  model text not null,
  manufacture_year int,
  model_year int,
  color text,
  plate text,
  renavam text,
  chassis text,
  mileage numeric,
  sale_value numeric(12,2) not null default 0,
  down_payment numeric(12,2) not null default 0,
  financed_value numeric(12,2) not null default 0,
  installments_count int not null default 1,
  installment_value numeric(12,2) not null default 0,
  first_due_date date not null,
  due_day int,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contract_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  content text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  contract_number text not null unique,
  template_content text not null,
  rendered_content text not null,
  total_value numeric(12,2) not null default 0,
  down_payment numeric(12,2) not null default 0,
  financed_value numeric(12,2) not null default 0,
  installments_count int not null default 1,
  status text not null default 'ativo' check (status in ('ativo','quitado','vencido','cancelado')),
  signed_at timestamptz,
  next_due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.installments (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  installment_number int not null,
  amount numeric(12,2) not null default 0,
  due_date date not null,
  paid_at timestamptz,
  status text not null default 'pendente' check (status in ('pendente','paga','vencida')),
  notes text,
  receipt_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(contract_id, installment_number)
);

create table if not exists public.scanned_contracts (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete set null,
  file_url text not null,
  file_name text not null,
  file_type text not null,
  manual_due_date date,
  manual_amount numeric(12,2),
  status text not null default 'ativo' check (status in ('ativo','quitado','vencido','cancelado')),
  notes text,
  ocr_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  installment_id uuid not null references public.installments(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  notification_type text not null check (notification_type in ('amanha','hoje','vencida')),
  sent_to text not null,
  message text not null,
  sent_at timestamptz not null default now(),
  provider_response jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.app_settings (
  id uuid primary key default gen_random_uuid(),
  store_name text default 'Martins Veículos',
  owner_whatsapp text,
  notify_tomorrow boolean not null default true,
  notify_today boolean not null default true,
  notify_overdue boolean not null default true,
  notification_text text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists customers_updated_at on public.customers;
create trigger customers_updated_at before update on public.customers for each row execute function public.set_updated_at();
drop trigger if exists vehicles_updated_at on public.vehicles;
create trigger vehicles_updated_at before update on public.vehicles for each row execute function public.set_updated_at();
drop trigger if exists contracts_updated_at on public.contracts;
create trigger contracts_updated_at before update on public.contracts for each row execute function public.set_updated_at();
drop trigger if exists contract_templates_updated_at on public.contract_templates;
create trigger contract_templates_updated_at before update on public.contract_templates for each row execute function public.set_updated_at();
drop trigger if exists installments_updated_at on public.installments;
create trigger installments_updated_at before update on public.installments for each row execute function public.set_updated_at();
drop trigger if exists scanned_contracts_updated_at on public.scanned_contracts;
create trigger scanned_contracts_updated_at before update on public.scanned_contracts for each row execute function public.set_updated_at();
drop trigger if exists app_settings_updated_at on public.app_settings;
create trigger app_settings_updated_at before update on public.app_settings for each row execute function public.set_updated_at();

alter table public.customers enable row level security;
alter table public.vehicles enable row level security;
alter table public.contracts enable row level security;
alter table public.contract_templates enable row level security;
alter table public.installments enable row level security;
alter table public.scanned_contracts enable row level security;
alter table public.notification_logs enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists "authenticated read customers" on public.customers;
drop policy if exists "authenticated write customers" on public.customers;
drop policy if exists "authenticated read vehicles" on public.vehicles;
drop policy if exists "authenticated write vehicles" on public.vehicles;
drop policy if exists "authenticated read contracts" on public.contracts;
drop policy if exists "authenticated write contracts" on public.contracts;
drop policy if exists "authenticated read templates" on public.contract_templates;
drop policy if exists "authenticated write templates" on public.contract_templates;
drop policy if exists "authenticated read installments" on public.installments;
drop policy if exists "authenticated write installments" on public.installments;
drop policy if exists "authenticated read scanned" on public.scanned_contracts;
drop policy if exists "authenticated write scanned" on public.scanned_contracts;
drop policy if exists "authenticated read logs" on public.notification_logs;
drop policy if exists "authenticated write logs" on public.notification_logs;
drop policy if exists "authenticated read settings" on public.app_settings;
drop policy if exists "authenticated write settings" on public.app_settings;

create policy "authenticated read customers" on public.customers for select to authenticated using (true);
create policy "authenticated write customers" on public.customers for all to authenticated using (true) with check (true);
create policy "authenticated read vehicles" on public.vehicles for select to authenticated using (true);
create policy "authenticated write vehicles" on public.vehicles for all to authenticated using (true) with check (true);
create policy "authenticated read contracts" on public.contracts for select to authenticated using (true);
create policy "authenticated write contracts" on public.contracts for all to authenticated using (true) with check (true);
create policy "authenticated read templates" on public.contract_templates for select to authenticated using (true);
create policy "authenticated write templates" on public.contract_templates for all to authenticated using (true) with check (true);
create policy "authenticated read installments" on public.installments for select to authenticated using (true);
create policy "authenticated write installments" on public.installments for all to authenticated using (true) with check (true);
create policy "authenticated read scanned" on public.scanned_contracts for select to authenticated using (true);
create policy "authenticated write scanned" on public.scanned_contracts for all to authenticated using (true) with check (true);
create policy "authenticated read logs" on public.notification_logs for select to authenticated using (true);
create policy "authenticated write logs" on public.notification_logs for all to authenticated using (true) with check (true);
create policy "authenticated read settings" on public.app_settings for select to authenticated using (true);
create policy "authenticated write settings" on public.app_settings for all to authenticated using (true) with check (true);

insert into public.contract_templates (name, content, is_default)
select
  'Modelo padrão',
  $contract$
CONTRATO DE COMPRA E VENDA DE VEÍCULO COM PAGAMENTO POR PROMISSÓRIA

VENDEDORA:
Martins Veículos, pessoa jurídica ou estabelecimento comercial responsável pela venda do veículo descrito neste contrato.

COMPRADOR:
{{cliente_nome}}, inscrito no CPF sob o número {{cliente_cpf}}, RG {{cliente_rg}}, residente e domiciliado em {{cliente_endereco}}, telefone {{cliente_telefone}}.

CLÁUSULA 1: DO OBJETO
A VENDEDORA vende ao COMPRADOR o veículo abaixo descrito:

Marca: {{veiculo_marca}}
Modelo: {{veiculo_modelo}}
Ano: {{veiculo_ano}}
Cor: {{veiculo_cor}}
Placa: {{veiculo_placa}}
Renavam: {{veiculo_renavam}}
Chassi: {{veiculo_chassi}}

CLÁUSULA 2: DO VALOR DA VENDA
O valor total da venda é de {{valor_total}}.

O COMPRADOR pagou a título de entrada o valor de {{valor_entrada}}.

O saldo restante será pago por meio de promissórias, em {{quantidade_parcelas}} parcelas de {{valor_parcela}}, com primeiro vencimento em {{data_primeiro_vencimento}}.

CLÁUSULA 3: DO PAGAMENTO
O COMPRADOR se compromete a pagar as parcelas nas datas acordadas.

O atraso no pagamento poderá gerar cobrança, bloqueio de novas negociações e demais medidas permitidas em lei.

CLÁUSULA 4: DA RESPONSABILIDADE PELO VEÍCULO
A partir da assinatura deste contrato e entrega do veículo, o COMPRADOR assume total responsabilidade sobre multas, impostos, taxas, conservação, uso, danos e demais obrigações relacionadas ao veículo.

CLÁUSULA 5: DA INADIMPLÊNCIA
Em caso de atraso ou inadimplência, a VENDEDORA poderá realizar contato com o COMPRADOR e suas referências informadas para cobrança dos valores em aberto.

CLÁUSULA 6: DAS REFERÊNCIAS
O COMPRADOR informa como referências pessoais:

Referência 1:
Nome: {{referencia_1_nome}}
Telefone: {{referencia_1_telefone}}
Parentesco: {{referencia_1_parentesco}}

Referência 2:
Nome: {{referencia_2_nome}}
Telefone: {{referencia_2_telefone}}
Parentesco: {{referencia_2_parentesco}}

CLÁUSULA 7: DO FORO
As partes elegem o foro da comarca da sede da VENDEDORA para resolver eventuais questões relacionadas ao presente contrato.

E por estarem de acordo, as partes assinam o presente contrato.

Data: {{data_contrato}}

VENDEDORA:
Martins Veículos

COMPRADOR:
{{cliente_nome}}
$contract$,
  true
where not exists (select 1 from public.contract_templates where is_default = true);

insert into public.app_settings (store_name, notify_tomorrow, notify_today, notify_overdue)
select 'Martins Veículos', true, true, true
where not exists (select 1 from public.app_settings);

insert into storage.buckets (id, name, public)
values ('scanned-contracts', 'scanned-contracts', false)
on conflict (id) do nothing;

drop policy if exists "authenticated read scanned storage" on storage.objects;
drop policy if exists "authenticated upload scanned storage" on storage.objects;
drop policy if exists "authenticated update scanned storage" on storage.objects;

create policy "authenticated read scanned storage"
on storage.objects for select to authenticated
using (bucket_id = 'scanned-contracts');

create policy "authenticated upload scanned storage"
on storage.objects for insert to authenticated
with check (bucket_id = 'scanned-contracts');

create policy "authenticated update scanned storage"
on storage.objects for update to authenticated
using (bucket_id = 'scanned-contracts')
with check (bucket_id = 'scanned-contracts');
