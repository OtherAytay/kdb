#!/bin/bash
mkdir -p ./data
chmod 700 ./data
docker compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.frontend-prod.yml up --build; docker compose down
