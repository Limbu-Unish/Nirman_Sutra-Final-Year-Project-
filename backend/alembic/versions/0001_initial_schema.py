"""NirmanSutra initial schema (21 tables, 49 FKs)

Revision ID: 0001_initial_schema
Revises:
"""
from pathlib import Path

from alembic import op

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None

# alembic/versions/0001_initial_schema.py  ->  parents[2] is the backend/ folder
SQL_DIR = Path(__file__).resolve().parents[2] / "app" / "db" / "sql"


def _run_sql_file(filename: str) -> None:
    sql = (SQL_DIR / filename).read_text(encoding="utf-8")
    # The files have their own BEGIN/COMMIT. Alembic already wraps a migration in a
    # transaction, so remove them here.
    sql = sql.replace("\nBEGIN;\n", "\n", 1).replace("BEGIN;\n", "", 1)
    sql = sql.rsplit("COMMIT;", 1)[0]
    # Use the raw DBAPI cursor with no parameters: the SQL contains '%' characters
    # (in trigger messages) that SQLAlchemy/psycopg would treat as placeholders.
    cursor = op.get_bind().connection.cursor()
    try:
        cursor.execute(sql)
    finally:
        cursor.close()


def upgrade() -> None:
    _run_sql_file("01_nirmansutra_schema.sql")


def downgrade() -> None:
    _run_sql_file("99_drop_all.sql")
