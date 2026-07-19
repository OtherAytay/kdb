#!/bin/bash

echo "Shutting down the shared PostgreSQL database..."
docker compose -f docker-compose.shared-db.yml down
