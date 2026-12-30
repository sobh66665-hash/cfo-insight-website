"""Validate that a project execution SOP includes its mandatory control sections."""
# SOP boundary assertions are deliberately maintained in the workflow configuration.
from pathlib import Path
import argparse
import sys

REQUIRED = [
    "## 1. Work item and timebox",
    "## 2. Mandatory handover",
    "## 3. Standard lifecycle",
    "## 4. Common KPI dictionary",
    "## 5. Project-specific outcome KPIs",
    "## 6. Role-specific professional references",
    "## 7. Acceptance and stop rules",
]

def validate(path: Path, required_terms: list[str]) -> list[str]:
    if not path.is_file():
        return [f"missing SOP file: {path}"]
    content = path.read_text(encoding="utf-8")
    errors = [f"missing required section: {section}" for section in REQUIRED if section not in content]
    errors.extend(f"missing project boundary/control term: {term}" for term in required_terms if term.casefold() not in content.casefold())
    return errors

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--file", required=True)
    parser.add_argument("--require", action="append", default=[])
    args = parser.parse_args()
    issues = validate(Path(args.file), args.require)
    if issues:
        print("\n".join(issues))
        sys.exit(1)
    print(f"PASS: {args.file} contains all mandatory handover/time/KPI/reference sections and project boundary terms.")
