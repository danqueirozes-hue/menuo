#!/usr/bin/env bash
# Applies pending Prisma migrations before the Netlify build. Prisma Postgres
# sometimes refuses new connections for a few seconds (P1001 "Can't reach
# database server"), which used to fail the whole deploy, so retry with a
# growing pause before giving up.
for attempt in 1 2 3 4 5; do
  if npx prisma migrate deploy; then
    exit 0
  fi
  if [ "$attempt" -lt 5 ]; then
    echo "prisma migrate deploy failed (attempt $attempt/5), retrying in $((attempt * 10)) s..."
    sleep $((attempt * 10))
  fi
done
echo "prisma migrate deploy failed 5 times, giving up."
exit 1
