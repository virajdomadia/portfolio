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
#                custom rule "Deploy smoke test" = bypass for the deploy workflow's own check.
# API projects:  AI Bots = deny, "Block bots and crawlers" = deny by user agent.
#                No Bot Protection challenge here: the web servers, the deploy smoke tests and AI
#                assistants calling Tripsmith's MCP are all non-browser clients and would be blocked.
set -euo pipefail

VC=(npx --yes vercel@latest) # managed-rulesets needs CLI ≥ 66.4
WEB=(tripsmith frontrow pagecraft platter)
API=(tripsmith-api frontrow-api pagecraft-api platter-api)

# Self-declared bots: search engines, AI crawlers, SEO tools, archivers, link previewers, scrapers.
BOTS='(?i)(bot|crawl|spider|slurp|scrap|archiver|facebookexternalhit|meta-externalagent|embedly|bytespider|ahrefs|semrush|python-requests|python-urllib|aiohttp|go-http-client|java/|okhttp|headless|phantomjs|wget|httrack)'
# The deploy workflows' smoke test identifies itself with this user agent (curl -A).
SMOKE_UA='virajdomadia-deploy-smoke'

block_rule() {
  "${VC[@]}" firewall rules add "Block bots and crawlers" --project "$1" \
    --condition "{\"type\":\"user_agent\",\"op\":\"re\",\"value\":\"$BOTS\"}" \
    --action deny --yes
}

for p in "${WEB[@]}"; do
  echo "== $p (web)"
  "${VC[@]}" firewall rules add "Deploy smoke test" --project "$p" \
    --condition "{\"type\":\"user_agent\",\"op\":\"eq\",\"value\":\"$SMOKE_UA\"}" \
    --condition '{"type":"path","op":"inc","value":["/","/api/health"]}' \
    --action bypass --yes
  block_rule "$p"
  "${VC[@]}" firewall managed-rulesets update bot-protection --action challenge --project "$p" --yes
  "${VC[@]}" firewall managed-rulesets update ai-bots --action deny --project "$p" --yes
done

for p in "${API[@]}"; do
  echo "== $p (api)"
  block_rule "$p"
  "${VC[@]}" firewall managed-rulesets update ai-bots --action deny --project "$p" --yes
done

echo
echo "Staged. Review, then publish each project yourself:"
for p in "${WEB[@]}" "${API[@]}"; do
  echo "  ${VC[*]} firewall diff --project $p && ${VC[*]} firewall publish --project $p --confirm-name $p"
done
