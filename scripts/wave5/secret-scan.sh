#!/usr/bin/env bash
# Scan a tree for live-looking secrets. Print the rule name and path only.
# Needles are assembled so this file does not contain a contiguous secret prefix.
set -euo pipefail

ROOT="${1:-.}"
fail=0

rule_live="$(printf '%s' 'sk' '_live_')"
rule_akia="$(printf '%s' 'AK' 'IA')"
rule_pat="$(printf '%s' 'github' '_pat_')"
rule_ghp="$(printf '%s' 'gh' 'p_')"
rule_gho="$(printf '%s' 'gh' 'o_')"
rule_pk="$(printf '%s' 'BEGIN ' 'PRIVATE KEY')"
rule_rsa="$(printf '%s' 'BEGIN ' 'RSA PRIVATE KEY')"
rule_test="$(printf '%s' 'sk' '_test_')"
rule_fake="$(printf '%s' 'sk' '_test_fake')"

scan_file() {
  local file="$1"
  local -a names=("live" "akia" "pat" "ghp" "gho" "pk" "rsa")
  local -a needles=("$rule_live" "$rule_akia" "$rule_pat" "$rule_ghp" "$rule_gho" "$rule_pk" "$rule_rsa")
  local i
  for i in "${!needles[@]}"; do
    if grep -qF -- "${needles[$i]}" "$file"; then
      echo "SECRET_HIT rule=${names[$i]} file=${file}"
      fail=1
    fi
  done
  if grep -E -q "${rule_test}[A-Za-z0-9]" "$file"; then
    if ! grep -qF -- "$rule_fake" "$file"; then
      echo "SECRET_HIT rule=test_not_fake file=${file}"
      fail=1
    fi
  fi
}

while IFS= read -r file; do
  [[ -z "$file" ]] && continue
  scan_file "$file"
done < <(find "$ROOT" -type f \
  ! -path '*/node_modules/*' \
  ! -path '*/.git/*' \
  ! -path '*/.next/*' \
  \( -name '*.mjs' -o -name '*.js' -o -name '*.sh' -o -name '*.md' -o -name '*.json' -o -name '*.ts' -o -name '*.tsx' \))

if [[ "$fail" -ne 0 ]]; then
  echo "SECRET_SCAN_FAIL"
  exit 1
fi
echo "SECRET_SCAN_OK"
