"""Print only the deployment settings relevant to this defensive assessment."""

import json
import os
import sys

sys.path.insert(0, '/home/inventree/src/backend/InvenTree')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'InvenTree.settings')
import django

django.setup()
from django.conf import settings

names = (
    'DEBUG',
    'SESSION_COOKIE_HTTPONLY',
    'SESSION_COOKIE_SECURE',
    'SESSION_COOKIE_SAMESITE',
    'CSRF_COOKIE_HTTPONLY',
    'CSRF_COOKIE_SECURE',
    'CSRF_COOKIE_SAMESITE',
    'ALLOWED_HOSTS',
    'CORS_ALLOWED_ORIGINS',
    'CORS_ALLOW_ALL_ORIGINS',
    'CSRF_TRUSTED_ORIGINS',
    'BASIC_AUTH_ENABLED',
    'X_FRAME_OPTIONS',
    'SECURE_CONTENT_TYPE_NOSNIFF',
)
result = {name: getattr(settings, name, None) for name in names}
result['database_engine'] = settings.DATABASES['default']['ENGINE']
result['middleware'] = settings.MIDDLEWARE
result['authentication_classes'] = settings.REST_FRAMEWORK[
    'DEFAULT_AUTHENTICATION_CLASSES'
]
result['permission_classes'] = settings.REST_FRAMEWORK['DEFAULT_PERMISSION_CLASSES']
print('SQE_JSON=' + json.dumps(result, sort_keys=True))
