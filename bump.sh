#!/usr/bin/env bash
# bump.sh — بيزوّد رقم النسخة في كل حاجة ويرفع على GitHub.
set -euo pipefail
cd "$(dirname "$0")"
BUILD="${1:-$(date +%Y%m%d-%H%M)}"
python3 - "$BUILD" <<'PY'
import json, re, sys
build = sys.argv[1]
json.dump({"build": build}, open('version.json', 'w'), ensure_ascii=False)
s = open('app.js', encoding='utf-8').read()
s = re.sub(r"(from '\./(?:avatar|signs|dictionary|replies|esl|esl-labels|clips|personal|normalisation|forest)\.js)\?v=[^']*'", r"\1?v=" + build + "'", s)
s = re.sub(r"(import\('\./esl\.js)\?v=[^']*'", r"\1?v=" + build + "'", s)
s = re.sub(r"('\./model/esl55\.json)\?v=[^']*'", r"\1?v=" + build + "'", s)
s = re.sub(r"('\./model/esl_forest_small\.bin)\?v=[^']*'", r"\1?v=" + build + "'", s)
s = re.sub(r"('\\./clips/manifest\\.json)\?v=[^']*'", r"\1?v=" + build + "'", s)
s = re.sub(r"(`\\./clips/\$\{file\})\?v=[^`]*`", r"\1?v=" + build + "`", s)
open('app.js', 'w', encoding='utf-8').write(s)
print('build ->', build)
PY
git add -A
git -c user.email=esmaelmohammed1857@gmail.com -c user.name=somvv3a commit -q -m "build ${BUILD}"
GIT_SSH_COMMAND="ssh -i /tmp/josoor-key -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o IdentitiesOnly=yes" \
  git push git@github.com:somvv3a/josoor.git main
echo "pushed ${BUILD}"
