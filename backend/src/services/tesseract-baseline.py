"""
传统 OCR 基线方案（Tesseract + 正则）

保留此文件是为了方案对比：它需要为每种票种维护正则模板，新票种上线要改代码。
生产实现见 src/services/vision.ts（GPT-4o Vision）。

对比结论见 docs/方案对比.md
"""

import re
import subprocess


def extract_fields(image_path: str) -> dict:
    # 调用 tesseract 命令行（需本机安装 chi_sim 语言包）
    result = subprocess.run(
        ["tesseract", image_path, "stdout", "-l", "chi_sim+eng"],
        capture_output=True, text=True, check=True,
    )
    text = result.stdout
    return {
        "invoiceNumber": _match(r"发票号码[:：]\s*(\d+)", text),
        "date": _normalize_date(_match(r"日期[:：]\s*(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})", text)),
        "amount": _to_float(_match(r"(?:价税合计|金额)[:：]\s*([0-9.]+)", text)),
        "tax": _to_float(_match(r"税额[:：]\s*([0-9.]+)", text)),
        "buyer": _match(r"购买方[:：]\s*(.+)", text),
        "seller": _match(r"销售方[:：]\s*(.+)", text),
    }


def _match(pattern: str, text: str):
    m = re.search(pattern, text)
    return m.group(1).strip() if m else None


def _normalize_date(value):
    if not value:
        return None
    return re.sub(r"[年月/]", "-", value.replace("日", ""))


def _to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None
