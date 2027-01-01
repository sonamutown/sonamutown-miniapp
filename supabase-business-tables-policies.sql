-- SonamuTown business tables admin-only RLS policies (2027-01-01)
-- Run in Supabase SQL Editor. Tables already exist with RLS enabled;
-- this adds grants + admin-only policies so /management-dashboard/ can CRUD.
-- Uses public.is_admin() created for profiles security policy.

do $$
declare t text;
begin
  foreach t in array array['students','university_partners','applications','student_contracts','commission_records','invoices','expenses','payments','exchange_rates','monthly_financials']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin_all', t);
    execute format($p$create policy %I on public.%I for all to authenticated
      using (public.is_admin()) with check (public.is_admin())$p$, t || '_admin_all', t);
  end loop;
end $$;

-- Verification: 10 tables, rowsecurity=true, one admin policy each
select tablename, rowsecurity from pg_tables
where schemaname='public' and tablename in
('students','university_partners','applications','student_contracts','commission_records','invoices','expenses','payments','exchange_rates','monthly_financials')
order by tablename;
select tablename, policyname, cmd from pg_policies
where schemaname='public' and policyname like '%_admin_all'
order by tablename;
