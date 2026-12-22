#!/bin/sh
# Rebuilds index.html from the files in src/
cd "$(dirname "$0")/src"
{ cat head.html body.html; echo '<script>'; echo '{'; cat a_core.js b_level.js c_game.js d_render.js e_ui.js; echo '}'; echo '</script>'; echo '</body></html>'; } > ../index.html
