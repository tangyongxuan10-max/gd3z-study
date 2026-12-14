#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""构建广东高职高考 3+证书学习系统。

输入：
  src/shell.html, src/app.css, src/app.js, content/*.json, icons/*
输出：
  index.html                    PWA 主应用（CSS/JS/题库全部内联）
  standalone/index-standalone.html  单文件离线版（图标也用 data URI 内联）

只使用 Python 标准库。重复运行会覆盖两个生成文件。
"""
from __future__ import annotations

import base64
import json
import shutil
import struct
import subprocess
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
CONTENT = ROOT / "content"
ICONS = ROOT / "icons"
STANDALONE_DIR = ROOT / "standalone"

SUBJECT_NAMES = {"chinese": "语文", "math": "数学", "english": "英语"}
EXPECTED_SUBJECTS = {"chinese": "chinese", "math": "math", "english": "english"}
MICRO_STEP_TYPES = {"read_card", "single_choice", "variant"}
REQUIRED_SHELL = [
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="apple-mobile-web-app-title" content="3+证书学习">',
    '<meta name="theme-color" content="#f7f7f5">',
    '<link rel="apple-touch-icon" href="icons/icon-180.png">',
    '<link rel="manifest" href="manifest.webmanifest">',
    "/*__APP_CSS__*/",
    "/*__QUESTION_BANK__*/",
    "/*__APP_JS__*/",
]


def fail(message: str) -> None:
    print("BUILD FAILED: " + message)
    raise SystemExit(1)


def read_utf8(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8")
    except OSError as exc:
        fail(f"读取失败 {path}: {exc}")


def load_bank() -> list[dict]:
    all_ids: set[str] = set()
    all_stems: set[str] = set()
    bank: list[dict] = []
    for subject, expected in EXPECTED_SUBJECTS.items():
        path = CONTENT / f"{subject}.json"
        if not path.is_file():
            fail(f"缺少题库文件 {path}")
        try:
            items = json.loads(read_utf8(path))
        except json.JSONDecodeError as exc:
            fail(f"{path.name} 不是合法 JSON: {exc}")
        if not isinstance(items, list):
            fail(f"{path.name} 顶层必须是数组")
        if len(items) < 30:
            fail(f"{path.name} 只有 {len(items)} 题，至少需要 30 题")

        counts = {0: 0, 1: 0, 2: 0, 3: 0}
        for i, q in enumerate(items):
            where = f"{path.name}[{i}]"
            if not isinstance(q, dict):
                fail(f"{where} 不是对象")
            for key in ("id", "subject", "topic", "stem", "options", "answer", "explanation"):
                if key not in q:
                    fail(f"{where} 缺少字段 {key}")
            if q["subject"] != expected:
                fail(f"{where} subject={q['subject']!r}，应为 {expected!r}")
            if not isinstance(q["id"], str) or not q["id"].strip():
                fail(f"{where} id 非法")
            if q["id"] in all_ids:
                fail(f"题目 id 重复: {q['id']}")
            all_ids.add(q["id"])
            if not isinstance(q["stem"], str) or not q["stem"].strip():
                fail(f"{where} stem 为空")
            stem_key = q["stem"].strip()
            if stem_key in all_stems:
                fail(f"{where} 题干与其他题重复: {stem_key[:30]}...")
            all_stems.add(stem_key)
            opts = q["options"]
            if not isinstance(opts, list) or len(opts) != 4:
                fail(f"{where} options 必须正好 4 项")
            if any(not isinstance(x, str) or not x.strip() for x in opts):
                fail(f"{where} options 存在空项")
            if len(set(x.strip() for x in opts)) != 4:
                fail(f"{where} options 存在重复项")
            ans = q["answer"]
            if not isinstance(ans, int) or isinstance(ans, bool) or not 0 <= ans <= 3:
                fail(f"{where} answer 必须是 0..3 的整数")
            counts[ans] += 1
            if not isinstance(q["explanation"], str) or not q["explanation"].strip():
                fail(f"{where} explanation 为空")
            if not isinstance(q["topic"], str) or not q["topic"].strip():
                fail(f"{where} topic 为空")
            video_url = q.get("videoUrl", "")
            if video_url and (not isinstance(video_url, str) or not (
                video_url.startswith(("http://", "https://"))
                or video_url.startswith("video/")
            )):
                fail(f"{where} videoUrl 必须为空、http(s) 链接或 video/ 相对路径")
            card_points = q.get("card_points", [])
            if card_points and (not isinstance(card_points, list) or not all(isinstance(point, str) and point.strip() for point in card_points)):
                fail(f"{where} card_points 必须是字符串数组")
            step = q.get("micro_step")
            if not isinstance(step, dict):
                fail(f"{where} 缺少 micro_step 对象")
            if step.get("step_type") not in MICRO_STEP_TYPES:
                fail(f"{where} micro_step.step_type 非法")
            seconds = step.get("estimated_seconds")
            if not isinstance(seconds, int) or isinstance(seconds, bool) or not 15 <= seconds <= 300:
                fail(f"{where} micro_step.estimated_seconds 必须是 15..300 的整数")

        print(f"  {SUBJECT_NAMES[subject]}: {len(items):2d} 题 | 答案 A/B/C/D = "
              f"{counts[0]}/{counts[1]}/{counts[2]}/{counts[3]}")
        bank.extend(items)

    # 统一字段顺序，保证内联 JSON 稳定；保留 explanation 字段。
    normalized = []
    for q in bank:
        normalized.append({
            "id": q["id"],
            "subject": q["subject"],
            "topic": q["topic"],
            "stem": q["stem"],
            "options": q["options"],
            "answer": q["answer"],
            "explanation": q["explanation"],
            "videoUrl": q.get("videoUrl", ""),
            "card_title": q.get("card_title", ""),
            "card_points": q.get("card_points", []),
            "micro_step": {
                "step_type": q["micro_step"]["step_type"],
                "estimated_seconds": q["micro_step"]["estimated_seconds"],
            },
        })
    return normalized


def validate_manifest() -> None:
    path = ROOT / "manifest.webmanifest"
    if not path.is_file():
        fail("缺少 manifest.webmanifest")
    try:
        manifest = json.loads(read_utf8(path))
    except json.JSONDecodeError as exc:
        fail(f"manifest.webmanifest 不是合法 JSON: {exc}")
    for key, expected in (
        ("display", "standalone"),
        ("start_url", "./"),
        ("scope", "./"),
    ):
        if manifest.get(key) != expected:
            fail(f"manifest {key} 应为 {expected!r}")
    sizes = set()
    for icon in manifest.get("icons", []):
        src = icon.get("src", "")
        sizes.add(icon.get("sizes"))
        if not (ROOT / src).is_file():
            fail(f"manifest 图标不存在: {src}")
    for required in ("180x180", "192x192", "512x512"):
        if required not in sizes:
            fail(f"manifest 缺少 {required} 图标声明")
    for icon in manifest.get("icons", []):
        src = icon.get("src", "")
        size = icon.get("sizes", "")
        if size in ("180x180", "192x192", "512x512"):
            validate_png(ROOT / src, int(size.split("x")[0]), int(size.split("x")[1]))
    print("  manifest: display=standalone, start_url=./, scope=./, 180/192/512 图标齐全")


def validate_png(path: Path, width: int, height: int) -> None:
    """校验 PNG 签名与 IHDR 宽高，避免 1×1 图标通过存在性检查。"""
    try:
        data = path.read_bytes()
    except OSError as exc:
        fail(f"图标读取失败 {path}: {exc}")
    if len(data) < 24 or data[:8] != b"\x89PNG\r\n\x1a\n" or data[12:16] != b"IHDR":
        fail(f"图标不是合法 PNG: {path.relative_to(ROOT)}")
    actual_width, actual_height = struct.unpack(">II", data[16:24])
    if (actual_width, actual_height) != (width, height):
        fail(
            f"图标尺寸错误 {path.relative_to(ROOT)}: "
            f"声明 {width}x{height}，实际 {actual_width}x{actual_height}"
        )


def validate_service_worker() -> None:
    path = ROOT / "sw.js"
    if not path.is_file():
        fail("缺少 sw.js")
    node = shutil.which("node")
    if not node:
        print("  sw.js: 未找到 node，跳过语法检查（建议安装 Node.js 后复验）")
        return
    result = subprocess.run(
        [node, "--check", str(path)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if result.returncode != 0:
        fail("sw.js 语法检查失败: " + (result.stderr or result.stdout).strip()[:300])
    print("  sw.js: node --check 通过")


def validate_template() -> None:
    path = ROOT / "content" / "template.json"
    if not path.is_file():
        fail("缺少 content/template.json")
    try:
        data = json.loads(read_utf8(path))
    except Exception as exc:
        fail("content/template.json 不是合法 JSON: " + str(exc))
    if not isinstance(data, dict) or not isinstance(data.get("questions"), list) or not data["questions"]:
        fail("content/template.json 缺少非空 questions 数组")
    for index, q in enumerate(data["questions"], start=1):
        if not isinstance(q, dict):
            fail(f"template 第 {index} 题不是对象")
        for key in ("id", "stem", "options", "answer", "video"):
            if key not in q:
                fail(f"template 第 {index} 题缺少 {key}")
        if not isinstance(q["options"], list) or len(q["options"]) < 2:
            fail(f"template 第 {index} 题 options 至少 2 项")
        answer = q["answer"]
        if not isinstance(answer, int) or answer < 0 or answer >= len(q["options"]):
            fail(f"template 第 {index} 题 answer 越界")
        video = q["video"]
        if not isinstance(video, dict) or not (video.get("bvid") or video.get("iframe")):
            fail(f"template 第 {index} 题 video 需要 bvid 或 iframe")
    print(f"  template.json: {len(data['questions'])} 个示例，bvid/iframe 字段通过")


def replace_once(text: str, marker: str, replacement: str, label: str) -> str:
    count = text.count(marker)
    if count != 1:
        fail(f"{label} 占位符应出现 1 次，实际 {count} 次: {marker}")
    return text.replace(marker, replacement)


def build_html(css: str, js: str, bank: list[dict], standalone: bool) -> str:
    shell = read_utf8(SRC / "shell.html")
    for needle in REQUIRED_SHELL:
        if needle not in shell:
            fail(f"shell.html 缺少必需内容: {needle}")

    bank_json = json.dumps(bank, ensure_ascii=False, separators=(",", ":"))
    # 防止题库文本意外闭合 <script>；对 JS 字符串而言 \/ 等价于 /。
    bank_json = bank_json.replace("</", "<\\/")
    bank_json = bank_json.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")

    if "</style>" in css.lower():
        fail("app.css 含有 </style>，无法安全内联")
    if "</script>" in js.lower():
        fail("app.js 含有 </script>，无法安全内联")

    html = shell
    html = replace_once(html, "/*__APP_CSS__*/", css, "CSS")
    html = replace_once(html, "/*__QUESTION_BANK__*/", bank_json, "题库")
    app_source = js
    if standalone:
        app_source = "window.__STANDALONE__ = true;\n" + app_source
    html = replace_once(html, "/*__APP_JS__*/", app_source, "JS")

    if standalone:
        icon_b64 = base64.b64encode((ICONS / "icon-180.png").read_bytes()).decode("ascii")
        html = html.replace(
            '<link rel="apple-touch-icon" href="icons/icon-180.png">',
            '<link rel="apple-touch-icon" href="data:image/png;base64,' + icon_b64 + '">',
        )
        html = html.replace(
            '<link rel="manifest" href="manifest.webmanifest">\n',
            "<!-- 单文件离线版：manifest 与 Service Worker 均不使用，所有资源已内联。 -->\n",
        )
        html = html.replace(
            "<title>3+证书学习 · 广东高职高考</title>",
            "<title>3+证书学习 · 单文件离线版</title>",
        )

    banner = (
        "<!-- 此文件由 tools/build.py 生成，请编辑 src/ 与 content/ 后重新构建。 -->\n"
        if not standalone
        else "<!-- 单文件离线版：由 tools/build.py 生成，CSS/JS/题库/图标均已内联。 -->\n"
    )
    html = html.replace("<!DOCTYPE html>\n", "<!DOCTYPE html>\n" + banner, 1)

    if standalone:
        for broken in ('href="icons/', 'href="manifest.webmanifest"', 'src="sw.js"'):
            if broken in html:
                fail(f"单文件版仍引用外部资源: {broken}")
        if "window.__STANDALONE__ = true;" not in html:
            fail("单文件版缺少 __STANDALONE__ 标记")
    return html


def write_output(path: Path, html: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(html, encoding="utf-8", newline="\n")
    size = path.stat().st_size
    print(f"  写入 {path.relative_to(ROOT)}  ({size / 1024:.1f} KB)")


def main() -> None:
    print("构建 广东高职高考 3+证书学习系统")
    print("[1/4] 校验题库")
    bank = load_bank()
    print(f"  合计 {len(bank)} 题，全部字段校验通过")
    print("[2/4] 校验 manifest")
    validate_manifest()
    validate_service_worker()
    validate_template()
    print("[3/4] 读取源文件")
    css = read_utf8(SRC / "app.css")
    js = read_utf8(SRC / "app.js")
    print(f"  app.css {len(css) / 1024:.1f} KB | app.js {len(js) / 1024:.1f} KB")

    print("[4/4] 内联构建")
    index_html = build_html(css, js, bank, standalone=False)
    standalone_html = build_html(css, js, bank, standalone=True)
    write_output(ROOT / "index.html", index_html)
    write_output(STANDALONE_DIR / "index-standalone.html", standalone_html)

    # 生成后复核关键硬性要求。
    check = read_utf8(ROOT / "index.html")
    for needle in REQUIRED_SHELL[:-3]:
        if needle not in check:
            fail(f"index.html 生成后缺少: {needle}")
    if "/*__QUESTION_BANK__*/" in check or "/*__APP_JS__*/" in check or "/*__APP_CSS__*/" in check:
        fail("index.html 仍有未替换的占位符")
    print("构建完成：桌面/HTTPS 版与单文件离线版均已生成。")


if __name__ == "__main__":
    main()
