"""Export a public report and history from the local Weekly Trend Radar output."""
import argparse
import json
from pathlib import Path

PUBLIC_REPORT_FIELDS = (
    "schema_version", "generated_at", "current_start", "previous_start",
    "current_count", "previous_count", "coverage", "trending_words", "topics", "weekly_topic",
)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="Radar output directory containing report.json and history.json")
    args = parser.parse_args()
    report = json.loads((args.directory / "report.json").read_text(encoding="utf-8"))
    history = json.loads((args.directory / "history.json").read_text(encoding="utf-8"))
    if report.get("schema_version") != 2 or not all(field in report for field in PUBLIC_REPORT_FIELDS):
        parser.error("Expected a Weekly Trend Radar v2 report")
    if history.get("schema_version") != 1 or not isinstance(history.get("weeks"), dict):
        parser.error("Expected a Weekly Trend Radar v1 history archive")

    destination = Path(__file__).resolve().parents[1] / "public" / "trends-data"
    destination.mkdir(parents=True, exist_ok=True)
    for name, data in (
        ("report", {key: report[key] for key in PUBLIC_REPORT_FIELDS}),
        ("history", {"schema_version": 1, "weeks": history["weeks"]}),
    ):
        (destination / f"{name}.json").write_text(
            json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n"
        )
    print(f"Exported trend data to {destination}")


if __name__ == "__main__":
    main()
