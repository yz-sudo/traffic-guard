"""Build the portable edition using only the Python 3 standard library."""
from pathlib import Path
import re, base64

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT.parent / "环球小司机-星夜飞驰-巅峰回放版.html"


def inline():
    def read(name):
        return (ROOT / name).read_text(encoding="utf-8")

    def script(tag):
        body = read(tag.group(1))
        if "</script" in body.lower():
            raise ValueError("脚本含有未转义的结束标签 " + tag.group(1))
        return "<script>" + body + "</script>"

    source = read("index.html").replace(
        '<link rel="stylesheet" href="style.css">',
        "<style>" + read("style.css") + "</style>",
    )
    html = re.sub(r'<script src="([^"]+)"></script>', script, source)
    if '<script src=' in html or '<link rel="stylesheet"' in html:
        raise ValueError("仍有未内嵌的文件")
    for asset in ("glove.png", "rim.png"):
        encoded = base64.b64encode((ROOT / asset).read_bytes()).decode("ascii")
        html = html.replace('src="'+asset+'"', 'src="data:image/png;base64,' + encoded + '"')
    return html


if __name__ == "__main__":
    OUTPUT.write_text(inline(), encoding="utf-8")
    print(OUTPUT.name)

