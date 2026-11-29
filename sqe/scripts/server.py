"""Start only the isolated SQE source environment; never reset an existing database."""

import hashlib
import json
import os
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

root = Path('/home/inventree')
data = Path(os.environ['INVENTREE_DATA_DIR'])
data.mkdir(exist_ok=True)
for directory in ('static', 'media', 'backup', 'plugins'):
    (data / directory).mkdir(exist_ok=True)
config = data / 'config.yaml'
if not config.exists():
    shutil.copyfile(root / 'src/backend/InvenTree/config_template.yaml', config)
backend = root / 'src/backend/InvenTree'
subprocess.run(
    [sys.executable, str(backend / 'manage.py'), 'migrate', '--noinput'], check=True
)
subprocess.run([sys.executable, str(root / 'sqe/scripts/bootstrap.py')], check=True)
os.chdir(backend)
source_files = [
    'src/backend/InvenTree/order/models.py',
    'src/backend/InvenTree/stock/models.py',
]
(data / 'source-start.json').write_text(
    json.dumps(
        {
            'recordedAt': datetime.now(timezone.utc).isoformat(),
            'purpose': 'Backend source read immediately before starting the no-reload Django process',
            'sha256': {
                file: hashlib.sha256((root / file).read_bytes()).hexdigest()
                for file in source_files
            },
        },
        indent=2,
    )
)
os.execv(
    sys.executable,
    [sys.executable, 'manage.py', 'runserver', '0.0.0.0:8000', '--noreload'],
)
