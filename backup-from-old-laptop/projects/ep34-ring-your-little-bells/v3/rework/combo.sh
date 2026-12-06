#!/bin/sh
# builds rework/_combo.js = check-pickup + views (run both in one browser session)
D=projects/ep34-ring-your-little-bells/v3
{ echo "(() => { const a ="; cat $D/rework/check-pickup.js; echo ";"; echo "const b ="; cat $D/views.js; echo ";"; echo "b.json = a.json; return b; })()"; } > $D/rework/_combo.js
