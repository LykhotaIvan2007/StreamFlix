\getenv junior_user DB_JUNIOR_USER
\getenv mid_user DB_MID_USER
\getenv senior_user DB_SENIOR_USER
\getenv api_user DB_API_USER

BEGIN;

CREATE VIEW public.employee_account_status AS
SELECT account_id AS id, is_active
FROM public.accounts;

CREATE VIEW public.employee_profile_details AS
SELECT profile_id AS id, name, age
FROM public.profiles;

GRANT SELECT ON
    public.employee_account_status,
    public.employee_profile_details
    TO :"junior_user", :"mid_user", :"senior_user";

GRANT UPDATE (is_active) ON public.employee_account_status
    TO :"mid_user", :"senior_user";

GRANT UPDATE (name) ON public.employee_profile_details
    TO :"mid_user", :"senior_user";

GRANT SELECT ON public.films TO :"api_user";
GRANT SELECT, INSERT, DELETE, UPDATE ON public.refresh_tokens To :"api_user";
GRANT SELECT, INSERT, DELETE, UPDATE ON public.accounts To :"api_user";
GRANT SELECT, INSERT, DELETE, UPDATE ON public.profiles To :"api_user";

COMMIT;