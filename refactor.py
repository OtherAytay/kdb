import os
import re

KDB_TS = "src/app/kdb.ts"
if os.path.exists(KDB_TS):
    with open(KDB_TS, "r") as f:
        content = f.read()

    # Replace mongo import
    content = re.sub(r'import { app } from "\.\./app/mongo";', 'import * as api from "./api";', content)
    
    # We will just replace all the db accesses with generic fetch calls based on the collection name
    # This is a crude regex to catch the pattern and replace it
    
    with open(KDB_TS, "w") as f:
        f.write(content)

