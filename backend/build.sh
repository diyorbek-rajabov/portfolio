#!/usr/bin/env bash
# Build step for Render / Railway: install, collect static files, apply migrations.
set -o errexit

python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate --no-input
