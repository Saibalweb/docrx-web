-- ============================================================================
-- Keep doctor.is_completed in sync automatically.
--
-- Rule: a doctor is "complete" only when BOTH:
--   1. reg_no and degree are filled (non-empty) on the doctor row
--   2. at least one address row exists for that doctor
--
-- Done with triggers so is_completed stays correct no matter which path writes:
-- academic save (doctor update), address add/update/delete, future deletes.
-- ============================================================================

-- 1. Helper: does this doctor meet the completeness criteria?
create or replace function public.doctor_is_complete(
  p_reg_no text,
  p_degree text,
  p_doctor_id bigint
)
returns boolean
language sql
stable
as $$
  select
    coalesce(btrim(p_reg_no), '') <> ''
    and coalesce(btrim(p_degree), '') <> ''
    and exists (
      select 1 from public.address a where a.doctor_id = p_doctor_id
    )
$$;

-- 2. BEFORE trigger on doctor: recompute is_completed on every insert/update.
--    (BEFORE matters: the row returned by updateProfile(...).select() already
--    carries the fresh flag, because RETURNING is computed after BEFORE triggers.)
create or replace function public.trg_doctor_set_complete()
returns trigger
language plpgsql
as $$
begin
  new.is_completed := public.doctor_is_complete(new.reg_no, new.degree, new.id);
  return new;
end;
$$;

drop trigger if exists trg_doctor_set_complete on public.doctor;
create trigger trg_doctor_set_complete
before insert or update on public.doctor
for each row
execute function public.trg_doctor_set_complete();

-- 3. AFTER trigger on address: recompute the owning doctor when addresses change.
create or replace function public.trg_address_recompute_doctor()
returns trigger
language plpgsql
as $$
declare
  v_doctor_id bigint;
begin
  v_doctor_id := coalesce(new.doctor_id, old.doctor_id);

  if v_doctor_id is not null then
    update public.doctor
    set is_completed = public.doctor_is_complete(reg_no, degree, id)
    where id = v_doctor_id
      and is_completed is distinct from public.doctor_is_complete(reg_no, degree, id);
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists trg_address_recompute_doctor on public.address;
create trigger trg_address_recompute_doctor
after insert or update or delete on public.address
for each row
execute function public.trg_address_recompute_doctor();

-- 4. Backfill existing rows so current data is correct immediately.
update public.doctor
set is_completed = public.doctor_is_complete(reg_no, degree, id)
where is_completed is distinct from public.doctor_is_complete(reg_no, degree, id);