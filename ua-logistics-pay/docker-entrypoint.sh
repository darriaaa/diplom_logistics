#!/bin/sh
set -e
npx prisma db push
npx prisma db seed
npm run dev -- --hostname 0.0.0.0
