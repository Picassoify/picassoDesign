"""Maintainer build step. Read headers and tokenize text once, outside the CLI."""
import hashlib
import json
import math
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET

from PIL import Image
import tiktoken


def svg_size(file):
    tag = next(ET.iterparse(file, events=("start",)))[1]
    if tag.tag.split("}")[-1] != "svg":
        raise ValueError("Missing SVG root")
    view = re.split(r"[,\s]+", tag.get("viewBox", "").strip())
    dimensions = []
    for index, name in enumerate(("width", "height")):
        number = re.fullmatch(r"([0-9.]+)(?:px)?", tag.get(name, "").strip())
        value = number.group(1) if number else view[index + 2]
        dimensions.append(math.ceil(float(value)))
    return dimensions


def measure(root, request, encoding):
    file = (root / request["path"]).resolve(strict=True)
    file.relative_to(root)
    if request["image"]:
        if file.suffix.lower() == ".svg":
            width, height = svg_size(file)
            # Git may convert XML line endings on checkout. Match text receipts.
            digest = hashlib.sha256(file.read_text(encoding="utf-8").encode("utf-8"))
        else:
            with Image.open(file) as image:
                width, height = image.size
            digest = hashlib.sha256()
            with file.open("rb") as stream:
                for block in iter(lambda: stream.read(1024 * 1024), b""):
                    digest.update(block)
        result = dict(width=width, height=height)
    else:
        text = file.read_text(encoding="utf-8")
        result = dict(tokens=len(encoding.encode_ordinary(text)))
        digest = hashlib.sha256(text.encode("utf-8"))
    result["hash"] = digest.hexdigest()[:20]
    return result


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    encoding = tiktoken.get_encoding("o200k_base")
    results = {}
    for request in json.loads(sys.stdin.buffer.read()):
        try:
            results[request["path"]] = measure(root, request, encoding)
        except Exception as error:
            raise ValueError(f"Cannot measure {request['path']}: {error}") from error
    print(json.dumps(results))
