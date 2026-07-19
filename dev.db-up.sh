#!/bin/bash

# Ensure the shared data directory exists in the parent folder
mkdir -p ../kdb_shared_data
chmod 700 ../kdb_shared_data

# Ensure shared network exists
if ! docker network inspect kdb_shared >/dev/null 2>&1; then
    echo "Creating shared Docker network 'kdb_shared'..."
    docker network create kdb_shared
fi

echo "Starting the shared PostgreSQL database in the background..."
docker compose -f docker-compose.shared-db.yml up
