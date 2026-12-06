\getenv junior_user DB_JUNIOR_USER
\getenv junior_password DB_JUNIOR_PASSWORD
\getenv mid_user DB_MID_USER
\getenv mid_password DB_MID_PASSWORD
\getenv senior_user DB_SENIOR_USER
\getenv senior_password DB_SENIOR_PASSWORD
\getenv api_user DB_API_USER
\getenv api_password DB_API_PASSWORD
\getenv db_name POSTGRES_DB

BEGIN;

CREATE ROLE :"junior_user" LOGIN PASSWORD :'junior_password';
CREATE ROLE :"mid_user"    LOGIN PASSWORD :'mid_password';
CREATE ROLE :"senior_user" LOGIN PASSWORD :'senior_password';
CREATE ROLE :"api_user"   LOGIN PASSWORD :'api_password';

REVOKE ALL ON DATABASE :"db_name" FROM PUBLIC;
GRANT CONNECT ON DATABASE :"db_name"
    TO :"junior_user", :"mid_user", :"senior_user", :"api_user";

REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public
    TO :"junior_user", :"mid_user", :"senior_user", :"api_user";

COMMIT;