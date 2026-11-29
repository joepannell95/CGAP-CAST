#!/usr/bin/env bash
# Rebuilds cgapenterprises.com from the deploy that was live on Nov 28, 2026
# (6b0b303ba54116de5b8d0ca7), then applies:
#   patch.cjs   contact form posts to Netlify Forms, footer year stays current
#   upgrade.js  main page upgrade (Nov 29, 2026): CGAP numbers, government
#               strip, four divisions, founder, real sign strip, tighter copy,
#               link preview and tab icons, footer details
# Every file is checked against what was live and against the expected
# result, so anything unexpected fails the build and the live site stays as
# it is.
set -euo pipefail

OLD="https://6b0b303ba54116de5b8d0ca7--cgapenterprises.netlify.app"
mkdir -p site

get() { curl -fsSL --retry 3 --retry-delay 2 "$OLD/$1" -o "site/$1"; }
check() { echo "$2  site/$1" | sha256sum -c -; }

get index.html
get 404.html
get potentiam-video.mp4

check index.html 9b0870576b388d8701e612a110734f1e42efc20b6b14c41795872e105319dd59
check 404.html 16ff29865a67da6d7efd2b49578308cbd8e219dc783b0391c3a9530357b71838
check potentiam-video.mp4 2453123c1ca24ca04676bdfe6861b98ec07b51a3c612abad8236f27b23c019c9

node patch.cjs

check index.html 62752ec818fed0b3a9a9611baf813928d9a8c01c14edc795158a24c5cbf1e496
check 404.html 25a09c99dff5de84f6e105da01b2e64df1f3762d02f7bcd337a8ed4ab2143278

node upgrade.js site/index.html

# The upgraded page must carry the new pieces and keep the contact form.
for marker in 'id="at-a-glance"' 'id="real-signs"' 'id="founder"' 'id="procurement"' \
  'FOUR FOCUSED<br>DIVISIONS.' 'og-image.png' 'application/ld+json' \
  'data-netlify="true"' 'class="js-year"'; do
  grep -qF "$marker" site/index.html || { echo "missing after upgrade: $marker"; exit 1; }
done

# Icons, link preview image, sign photos and the capability statement.
cp -R assets/. site/

# Same rule as before: every other path serves the one page.
printf '/*    /index.html    200\n' > site/_redirects

ls -lR site | head -60
