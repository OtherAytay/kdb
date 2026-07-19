#!/bin/bash

# Connects to the main dev database using psql inside the docker container
docker exec -it kdb_postgres psql -U kdb_user -d kdb_main
