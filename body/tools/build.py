#!/usr/bin/env python3
"""body/index.html과 assets/ 안의 CSS·JS를 한 파일로 묶는다.

사용법 (저장소 맨 위 폴더에서)
  python3 body/tools/build.py      # body/dist/bones-muscles.html 만들기
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "dist" / "bones-muscles.html"


def bundle() -> str:
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    def inline_css(m):
        return "<style>\n" + (ROOT / m.group(1)).read_text(encoding="utf-8") + "</style>"

    def inline_js(m):
        code = (ROOT / m.group(1)).read_text(encoding="utf-8")
        return "<script>\n" + code.replace("</script", "<\\/script") + "</script>"

    html, n_css = re.subn(r'<link rel="stylesheet" href="(assets/[^"]+\.css)">', inline_css, html)
    html, n_js = re.subn(r'<script src="(assets/[^"]+\.js)"></script>', inline_js, html)
    if n_css != 1 or n_js != 2:
        sys.exit(f"index.html에서 묶을 파일을 찾지 못했어요 (css {n_css}개, js {n_js}개)")
    return html


def main():
    html = bundle()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding="utf-8")
    print(f"만듦: {OUT.relative_to(ROOT.parent)} ({len(html.encode('utf-8')) // 1024} KB)")


if __name__ == "__main__":
    main()
