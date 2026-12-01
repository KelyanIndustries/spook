#!/bin/sh
# Imports the Belgian Photon dump into /data/photon_data. Run through
# `docker compose run --rm photon-importer`.
set -eu

dump=/dump/photon-dump-belgium.jsonl.zst
if [ ! -f "$dump" ]; then
  echo "Missing $dump, see infra/README.md" >&2
  exit 1
fi

rm -rf /data/photon_data
zstd --stdout -d "$dump" | java $JAVA_OPTS -jar /opt/photon/photon.jar import \
  -data-dir /data \
  -import-file - \
  -languages fr,nl,en,de \
  -country-codes be
