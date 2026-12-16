"""Add tags and folders to notes."""

from alembic import op
import sqlalchemy as sa


revision = "0002_note_organization"
down_revision = "0001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("notes", sa.Column("tags", sa.JSON(), nullable=True))
    op.add_column("notes", sa.Column("folder", sa.String(length=255), nullable=True))
    op.execute("UPDATE notes SET tags = '[]' WHERE tags IS NULL")


def downgrade() -> None:
    op.drop_column("notes", "folder")
    op.drop_column("notes", "tags")
