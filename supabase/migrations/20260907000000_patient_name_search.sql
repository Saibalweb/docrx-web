-- Case-insensitive prefix search on patient name (used by the name autocomplete
-- in the prescription creation form). ILIKE 'q%' is left-anchored, so a btree
-- with text_pattern_ops on lower(name) supports it. Composite with doctor_id so
-- the per-doctor filter is covered by the same index.

create index if not exists patient_doctor_name_prefix_idx
  on public.patient (doctor_id, lower(name) text_pattern_ops);