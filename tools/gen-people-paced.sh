#!/usr/bin/env bash
# bash tools/gen-people-paced.sh <id>...  – one sheet at a time, ~200 s apart (engine limit: 20 images/hour per X-Requester; shared engine, do not hammer it)
cd "$(dirname "$0")/.."
pending=("$@")
for attempt in $(seq 1 60); do
  [ ${#pending[@]} -eq 0 ] && break
  id=${pending[0]}; pending=("${pending[@]:1}")
  [ -f tools/people-work/$id.jpg ] && continue
  out=$(REQ=temple-people-jewish PAR=1 node tools/gen-people.mjs "$id" 2>&1)
  echo "$out" | grep -v '^done'
  if [ -f tools/people-work/$id.jpg ]; then echo "GOT $id (left ${#pending[@]})"; wait=190
  elif echo "$out" | grep -q 'rate_limited\|all_accounts_unavailable'; then pending=("$id" "${pending[@]}"); wait=420
  else pending=("${pending[@]}" "$id"); wait=150; fi
  [ ${#pending[@]} -gt 0 ] && sleep $wait
done
echo "PACED END, still missing: ${pending[*]}"
