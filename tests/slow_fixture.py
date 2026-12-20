"""Create slow, paused test cases from labeled 16 kHz mono float32 audio."""
import json
import subprocess
import sys
from pathlib import Path


def generate(source, output):
    cases = json.loads(source.read_text(encoding="utf8"))
    output.mkdir(parents=True, exist_ok=False)
    for index, case in enumerate(cases):
        if not case.get("speakerId"):
            raise ValueError("Include an anonymous speakerId")
        pcm = (source.parent / case["file"]).read_bytes()
        cut = round(case.pop("pauseMs") * 16) * 4
        if not 0 < cut < len(pcm) or len(pcm) % 4:
            raise ValueError("Check pauseMs and PCM format")
        second = bytes(64000)
        padded = second + pcm[:cut] + second * 2 + pcm[cut:] + second
        case.update(file=f"{index}.raw", cohort="synthetic")
        subprocess.run(
            ["ffmpeg", "-v", "error", "-ar", "16000", "-f", "f32le",
             "-i", "-", "-af", "atempo=0.8", "-f", "f32le", str(output / case["file"])],
            input=padded, check=True,
        )
    (output / "manifest.json").write_text(json.dumps(cases, indent=2), encoding="utf8")


if __name__ == "__main__":
    generate(Path(sys.argv[1]), Path(sys.argv[2]))
