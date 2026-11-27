-- Enable this function as Authentication > Hooks > Before User Created.
-- It prevents Supabase from creating any user other than the app owner.
create or replace function public.restrict_sad_signup_to_owner(event jsonb)
returns jsonb
language plpgsql
as $$
declare
  signup_email text;
begin
  signup_email := lower(coalesce(event -> 'user' ->> 'email', ''));

  if signup_email = 'ndamenikbusiness@gmail.com' then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'This is a private workspace.'
    )
  );
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.restrict_sad_signup_to_owner(jsonb) to supabase_auth_admin;
revoke execute on function public.restrict_sad_signup_to_owner(jsonb) from anon, authenticated, public;
