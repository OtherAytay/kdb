#!/bin/bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml -f docker-compose.frontend-prod.yml up --build; docker compose down
