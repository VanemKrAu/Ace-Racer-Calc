#!/bin/sh
# 把公开安全版仓库 skill 同步到纯公开环境的「已安装」skill 目录。
#
# 注意：仓库内 .agents/skills/ace-racer-update/ 是公开安全版；工作区级副本可能额外包含
# 私有流程细则（仅存在于工作区级目录）。本脚本检测到目标目录含仓库外的额外文件时会拒绝覆盖，
# 避免公开安全版误覆盖工作区级完整副本；确认覆盖纯公开环境可设 ALLOW_PUBLIC_OVERWRITE=1。
#
# 用法：改完 SKILL.md 后，仅在纯公开环境同步
#   sh scripts/sync-skill.sh
#
# 换设备时如果 /skills 不在这个位置，用环境变量指过去：
#   SKILLS_DIR=/path/to/skills sh scripts/sync-skill.sh

set -e

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$REPO_ROOT/.agents/skills/ace-racer-update"
DST="${SKILLS_DIR:-/skills}/ace-racer-update"

if [ ! -f "$SRC/SKILL.md" ]; then
    echo "✗ 找不到源文件：$SRC/SKILL.md" >&2
    exit 1
fi

if [ -d "$DST" ]; then
    EXTRA="$(cd "$DST" && find . -type f -print | while IFS= read -r f; do
        [ -f "$SRC/$f" ] || printf '%s\n' "${f#./}"
    done)"
    if [ -n "$EXTRA" ] && [ "${ALLOW_PUBLIC_OVERWRITE:-0}" != "1" ]; then
        echo "✗ 目标目录包含仓库公开安全版之外的文件，可能为工作区级完整副本，拒绝覆盖：" >&2
        printf '  %s\n' "$EXTRA" >&2
        echo "  如确认要覆盖纯公开环境，请设置 ALLOW_PUBLIC_OVERWRITE=1 后重跑。" >&2
        exit 1
    fi
fi

mkdir -p "$DST"
cp -r "$SRC/." "$DST/"

if diff -q "$SRC/SKILL.md" "$DST/SKILL.md" > /dev/null 2>&1; then
    echo "✓ 已同步：$SRC/  →  $DST/"
    echo "  仓库版 $(wc -c < "$SRC/SKILL.md") 字节，两处一致"
else
    echo "✗ 同步后校验不一致，请检查 $DST" >&2
    exit 1
fi
