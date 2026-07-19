#!/bin/bash

# Ensure the shared data directory exists in the parent folder (shared across worktrees)
mkdir -p ../kdb_shared_data
chmod 700 ../kdb_shared_data

# Ensure shared network exists
if ! docker network inspect kdb_shared >/dev/null 2>&1; then
    echo "Creating shared Docker network 'kdb_shared'..."
    docker network create kdb_shared
fi

# Ensure shared db is running
if ! docker ps --format '{{.Names}}' | grep -q "^kdb_postgres$"; then
    echo "Starting shared database container..."
    docker compose -f docker-compose.shared-db.yml up -d
fi

echo "Waiting for PostgreSQL to be ready..."
until docker exec kdb_postgres pg_isready -U kdb_user > /dev/null 2>&1; do
    sleep 1
done

# Define worktree-specific database name
WORKTREE_NAME=$(basename "$PWD")
SAFE_NAME=${WORKTREE_NAME//[^a-zA-Z0-9]/_}
export DB_NAME=${DB_NAME:-kdb_${SAFE_NAME}}

echo "Ensuring logical database '$DB_NAME' exists..."
DB_EXISTS=$(docker exec -e PGPASSWORD=kdb_password kdb_postgres psql -U kdb_user -d kdb_db -tAc "SELECT 1 FROM pg_database WHERE datname='$DB_NAME'")
if [ "$DB_EXISTS" != "1" ]; then
    if [ "$DB_NAME" != "kdb_main" ]; then
        MAIN_EXISTS=$(docker exec -e PGPASSWORD=kdb_password kdb_postgres psql -U kdb_user -d kdb_db -tAc "SELECT 1 FROM pg_database WHERE datname='kdb_main'")
        if [ "$MAIN_EXISTS" = "1" ]; then
            echo "Creating database $DB_NAME as a copy of kdb_main..."
            docker exec -e PGPASSWORD=kdb_password kdb_postgres psql -U kdb_user -d kdb_db -c "CREATE DATABASE \"$DB_NAME\""
            echo "Copying data from master database..."
            docker exec -e PGPASSWORD=kdb_password kdb_postgres sh -c "pg_dump -U kdb_user kdb_main | psql -U kdb_user -d $DB_NAME"
        else
            echo "Creating empty database $DB_NAME..."
            docker exec -e PGPASSWORD=kdb_password kdb_postgres psql -U kdb_user -d kdb_db -c "CREATE DATABASE \"$DB_NAME\""
        fi
    else
        echo "Creating master database $DB_NAME..."
        docker exec -e PGPASSWORD=kdb_password kdb_postgres psql -U kdb_user -d kdb_db -c "CREATE DATABASE \"$DB_NAME\""
    fi
fi

# Auto-allocate ports dynamically on every run
get_free_port() {
    local port=$1
    while ss -ltn | grep -q ":$port\b"; do
        port=$((port+1))
    done
    echo $port
}

export BACKEND_PORT=$(get_free_port 8000)
export FRONTEND_PORT=$(get_free_port 3000)

echo "Starting worktree services (Backend: $BACKEND_PORT, Frontend: $FRONTEND_PORT, DB: $DB_NAME)..."
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

echo "Shutting down worktree services..."
docker compose -f docker-compose.yml -f docker-compose.dev.yml down
