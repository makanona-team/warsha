#!/bin/bash
# يُشغَّل عند نشر السيرفر من مجلد worker: يحجز العنوان مرة واحدة، ثم ينشر الوصلة والملفات الثابتة
set -euo pipefail
cd "$(dirname "$0")/../pages"; NAME=$(grep -oP '^name = "\K[^"]+' wrangler.toml); API="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/pages/projects"; H="Authorization: Bearer $CLOUDFLARE_API_TOKEN"
R=$(curl -s -H "$H" "$API/$NAME")
if [ "$(jq -r .success <<<"$R")" != true ]; then
  jq -e '.errors[]?|select(.code==8000007)' <<<"$R" >/dev/null || { echo "::error::مفتاح Cloudflare لا يصل إلى Pages: $(jq -c .errors <<<"$R")"; exit 1; }
  R=$(curl -s -X POST -H "$H" -H 'content-type: application/json' -d "{\"name\":\"$NAME\",\"production_branch\":\"main\"}" "$API")
  [ "$(jq -r .success <<<"$R")" = true ] || { echo "::error::تعذّر إنشاء المشروع: $(jq -c .errors <<<"$R")"; exit 1; }
  S=$(jq -r .result.subdomain <<<"$R")
  # إن كان الاسم محجوزاً تعطي Cloudflare اسماً مشابهاً. لا نريده: نحذف المشروع الفارغ الذي أنشأناه للتو ونتوقف
  if [ "$S" != "$NAME.pages.dev" ]; then curl -s -X DELETE -H "$H" "$API/$NAME" >/dev/null; echo "::error::الاسم $NAME محجوز، والمعروض $S"; exit 1; fi
fi
echo "العنوان: $(jq -r .result.subdomain <<<"$R")"
rm -rf ./dist; mkdir dist; cp -r ../pub/. dist/; rm -rf ./dist/l ./dist/w; cp _worker.js dist/
echo '{"version":1,"include":["/*"],"exclude":["/m/*","/a/*","/icon.png","/app/sw.js"]}' > dist/_routes.json
npx -y wrangler@3 pages deploy dist --project-name "$NAME" --branch main --commit-message deploy --commit-dirty=true
