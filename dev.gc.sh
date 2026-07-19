#!/bin/bash
# Garbage Collect orphan databases (run this after deleting a git worktree)

if ! docker ps --format '{{.Names}}' | grep -q "^kdb_postgres$"; then
    echo "Error: kdb_postgres is not running. Please start the shared database first."
    exit 1
fi

echo "Fetching active git worktrees..."
ACTIVE_DBS=("kdb_db" "postgres") # Protect system/default databases

# Parse git worktree list to get folder names
while read -r path; do
    if [ -n "$path" ]; then
        WT_NAME=$(basename "$path")
        SAFE_NAME=${WT_NAME//[^a-zA-Z0-9]/_}
        ACTIVE_DBS+=("kdb_${SAFE_NAME}")
    fi
done < <(git worktree list | awk '{print $1}')

echo "Active logical databases should be:"
for db in "${ACTIVE_DBS[@]}"; do
    echo " - $db"
done

echo ""
echo "Fetching all databases in PostgreSQL..."
ALL_DBS=$(docker exec -e PGPASSWORD=kdb_password kdb_postgres psql -U kdb_user -d kdb_db -tAc "SELECT datname FROM pg_database WHERE datistemplate = false;")

ORPHANS=()
for db in $ALL_DBS; do
    # Only care about databases starting with kdb_
    if [[ "$db" == kdb_* ]]; then
        FOUND=0
        for active in "${ACTIVE_DBS[@]}"; do
            if [ "$db" == "$active" ]; then
                FOUND=1
                break
            fi
        done
        if [ $FOUND -eq 0 ]; then
            ORPHANS+=("$db")
        fi
    fi
done

if [ ${#ORPHANS[@]} -eq 0 ]; then
    echo "No orphan databases found. Everything is clean!"
    exit 0
fi

echo "⚠️  Found orphan databases (worktrees deleted):"
for orphan in "${ORPHANS[@]}"; do
    echo " - $orphan"
done

if [ "$1" == "--force" ]; then
    echo "Dropping orphan databases..."
    for orphan in "${ORPHANS[@]}"; do
        echo "Dropping $orphan..."
        docker exec -e PGPASSWORD=kdb_password kdb_postgres psql -U kdb_user -d kdb_db -c "DROP DATABASE \"$orphan\""
    done
    echo "Cleanup complete."
else
    echo ""
    echo "Run './dev.gc.sh --force' to permanently delete these orphan databases."
fi
