"""Export only reports, preserving the isolated working copy privately in Docker."""

import re
import sys
import tarfile
from pathlib import Path

label, mode = sys.argv[1:]
if not re.fullmatch(r'[A-Za-z0-9_-]+', label) or mode not in ('prepare', 'execute'):
    raise SystemExit('Safe label and mode required')
directory = Path('/sqe-data') / label
destination = Path('/sqe-data') / f'{label}-{mode}-reports.tar.gz'
with tarfile.open(destination, 'x:gz') as archive:
    for file in sorted(directory.iterdir()):
        if file.is_file():
            archive.add(file, arcname=file.name)
print(destination)
