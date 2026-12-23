#!/usr/bin/env bash
# Blocks every bot and crawler at Vercel's edge for the 4 portfolio projects (web + api).
# Run once per new Vercel account, after the projects exist, from an EMPTY folder:
#
#   bash scripts/vercel-firewall.sh            # stages the rules (nothing is live yet)
#   then publish each project (the script prints the commands; you approve them)
#
# Why: bots were most of the traffic that woke the Python APIs from cold (2026-12-09 pause).
# A request the firewall denies or challenges runs no function and is not billed.
#
# Web projects:  Bot Protection = challenge (non-browser clients), AI Bots = deny,
#                custom rule "Block bots and crawlers" = deny by user agent,
#                custom rule "Allow deploy smoke test and cache refresh" = bypass for the deploy
#                workflow's smoke test and for the API's POST to the web's revalidate route.
# API projects:  AI Bots = deny, "Block bots and crawlers" = deny by user agent,
#                "Rate limit per IP" = 300 requests a minute per IP, then 429. Catches a scraper that
#                pretends to be a browser. Real use stays far below it (a page render calls the API a
#                few times); Pagecraft's editor presence posts (up to 10 a second) are left out.
#                Hobby allows 3 custom rules a project, one of them a rate limit.
#                No Bot Protection challenge here: the web servers, the deploy smoke tests and AI
#                assistants calling Tripsmith's MCP are all non-browser clients and would be blocked.
set -euo pipefail

VC=(npx --yes vercel@latest) # managed-rulesets needs CLI ≥ 66.4
WEB=(tripsmith frontrow pagecraft platter)
API=(tripsmith-api frontrow-api pagecraft-api platter-api)

# Self-declared bots: search engines, AI crawlers, SEO tools, archivers, link previewers, scrapers.
# Never add okhttp or java/: Frontrow's Android app sends okhttp as its user agent.
# No (?i): Vercel refuses inline flags, so both cases are spelled out.
BOTS='([Bb][Oo][Tt]|[Cc]rawl|[Ss]pider|[Ss]lurp|[Ss]crap|[Aa]rchiver|facebookexternalhit|meta-externalagent|[Ee]mbedly|[Bb]ytespider|[Aa]hrefs|[Ss]emrush|python-requests|[Pp]ython-urllib|aiohttp|[Gg]o-http-client|[Hh]eadless|[Pp]hantom[Jj][Ss]|[Ww]get|HTTrack|httrack)'
# The deploy workflows' smoke test identifies itself with this user agent (curl -A).
SMOKE_UA='virajdomadia-deploy-smoke'

block_rule() {
  "${VC[@]}" firewall rules add "Block bots and crawlers" --project "$1" \
    --condition "{\"type\":\"user_agent\",\"op\":\"re\",\"value\":\"$BOTS\"}" \
    --action deny --yes
}

deny_ai_bots() { # turned on first, then each group is set
  "${VC[@]}" firewall managed-rulesets enable ai-bots --project "$1" --yes
  for g in ai-crawlers ai-assistants; do
    "${VC[@]}" firewall managed-rulesets update ai-bots --group "$g" --action deny --project "$1" --yes
  done
}

rate_rule() { # $1 = project, rest = extra conditions
  local p=$1; shift
  "${VC[@]}" firewall rules add "Rate limit per IP" --project "$p" \
    --condition '{"type":"path","op":"pre","value":"/"}' "$@" \
    --action rate_limit --rate-limit-window 60 --rate-limit-requests 300 \
    --rate-limit-keys ip --rate-limit-action rate_limit --yes
}

for p in "${WEB[@]}"; do
  echo "== $p (web)"
  # Bot Protection would challenge two server-to-server callers; let them through, and only them:
  # the deploy workflow's smoke test, and the API telling the web to refresh a page after an edit
  # (POST /revalidate or /api/revalidate, which checks its own secret).
  # Pagecraft's API also has the web render an export (POST /api/export, same secret) and reads
  # its template photos (static files under /templates/).
  "${VC[@]}" firewall rules add "Allow deploy smoke test and cache refresh" --project "$p" \
    --condition "{\"type\":\"user_agent\",\"op\":\"eq\",\"value\":\"$SMOKE_UA\"}" \
    --condition '{"type":"path","op":"inc","value":["/","/api/health"]}' \
    --or \
    --condition '{"type":"method","op":"eq","value":"POST"}' \
    --condition '{"type":"path","op":"inc","value":["/revalidate","/api/revalidate","/api/export"]}' \
    --or \
    --condition '{"type":"method","op":"eq","value":"GET"}' \
    --condition '{"type":"path","op":"pre","value":"/templates/"}' \
    --action bypass --yes
  block_rule "$p"
  "${VC[@]}" firewall managed-rulesets update bot-protection --action challenge --project "$p" --yes
  deny_ai_bots "$p"
done

for p in "${API[@]}"; do
  echo "== $p (api)"
  block_rule "$p"
  if [ "$p" = pagecraft-api ]; then
    rate_rule "$p" --condition '{"type":"path","op":"sub","value":"/awareness","neg":true}'
  else
    rate_rule "$p"
  fi
  deny_ai_bots "$p"
done

echo
echo "Staged. Review, then publish each project yourself:"
for p in "${WEB[@]}" "${API[@]}"; do
  echo "  ${VC[*]} firewall diff --project $p && ${VC[*]} firewall publish --project $p --confirm-name $p"
done
