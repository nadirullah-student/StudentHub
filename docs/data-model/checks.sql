-- Run after 001_profile_records.sql in a disposable local database.
-- All test rows are rolled back.
begin;
do $$
declare
  first_profile uuid;
  second_profile uuid;
  first_version uuid;
  second_version uuid;
begin
  insert into profiles default values returning id into first_profile;
  insert into profiles default values returning id into second_profile;
  insert into profile_versions(profile_id, revision, name)
    values (first_profile, 1, 'Example One') returning id into first_version;
  insert into profile_versions(profile_id, revision, name)
    values (second_profile, 1, 'Example Two') returning id into second_version;
  insert into education(version_id, institution, start_year, end_year)
    values (first_version, 'Example University', 2024, 2028);
  insert into skills(version_id, position, name) values (first_version, 0, 'Example Skill');
  begin
    insert into profile_versions(profile_id, revision, name) values (first_profile, 1, 'Duplicate');
    raise exception 'Expected duplicate revision to fail';
  exception when unique_violation then null;
  end;
  begin
    insert into publications(profile_id, version_id) values (first_profile, second_version);
    raise exception 'Expected mismatched version to fail';
  exception when foreign_key_violation then null;
  end;
  insert into publications(profile_id, version_id) values (first_profile, first_version);
  delete from profiles where id = first_profile;
  if exists(select 1 from profile_versions where id = first_version)
     or exists(select 1 from skills where version_id = first_version)
     or exists(select 1 from publications where profile_id = first_profile) then
    raise exception 'Expected related rows to be removed';
  end if;
end;
$$;
rollback;
