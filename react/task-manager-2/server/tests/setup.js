// server/tests/setup.js
// Every test runs against the TEST database, never your real one.
// dotenv does not override variables that are already set, so your
// password still comes from .env and only the database name changes.
process.env.PGDATABASE = 'task_manager_test';