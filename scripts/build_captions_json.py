import json
from pathlib import Path

RAW = Path(r"c:\Users\AMAN\Desktop\edits\analysis\angel_one_dra_voiceover.json")
OUT = Path(r"c:\Users\AMAN\Desktop\edits\tools\remotion-studio\public\data\captions_words.json")

raw = json.loads(RAW.read_text(encoding="utf-8"))
words = []
for seg in raw["segments"]:
    for w in seg["words"]:
        txt = w["word"].strip()
        if not txt:
            continue
        words.append({"word": txt, "start": round(w["start"], 3), "end": round(w["end"], 3)})

for i, w in enumerate(words):
    t = w["word"]
    low = t.lower().strip(",.!?")
    if low == "150":
        t = "₹150"
    elif low == "100":
        t = "₹100"
    elif i > 0 and words[i - 1]["word"].lower().strip(",.!?") == "kar" and low == "refer":
        t = "'REFER'"
    elif low == "yeh":
        t = "ye"
    elif low == "to" and i > 0 and words[i - 1]["display"].lower() == "ye":
        t = "toh"
    w["display"] = t.upper()

chunks = []
cur = []
cur_chars = 0

def flush_chunk():
    global cur, cur_chars
    if not cur:
        return
    chunks.append({
        "startFrame": int(round(cur[0]["start"] * 30)),
        "endFrame": int(round(cur[-1]["end"] * 30)) + 2,
        "words": [
            {
                "text": x["display"],
                "startFrame": int(round(x["start"] * 30)),
                "endFrame": int(round(x["end"] * 30)) + 1,
            }
            for x in cur
        ],
    })
    cur = []
    cur_chars = 0

for w in words:
    d = w["display"]
    punct_break = any(d.endswith(p) for p in [",", ".", "!", "?"])
    # Strict max 3 words per group AND strict max 22 chars including single-space separators
    projected_chars = (cur_chars + 1 + len(d)) if cur else len(d)
    if cur and (len(cur) >= 3 or projected_chars > 22):
        flush_chunk()
    cur.append(w)
    cur_chars = (cur_chars + 1 + len(d)) if cur_chars else len(d)
    if punct_break:
        flush_chunk()
flush_chunk()

# Prevent consecutive chunks from overlapping frame ranges
for idx in range(len(chunks) - 1):
    if chunks[idx]["endFrame"] >= chunks[idx + 1]["startFrame"]:
        chunks[idx]["endFrame"] = max(chunks[idx]["startFrame"], chunks[idx + 1]["startFrame"] - 1)

OUT.write_text(json.dumps({"chunks": chunks}, indent=2, ensure_ascii=False), encoding="utf-8")
print("Generated caption chunks:", len(chunks), "last endFrame:", chunks[-1]["endFrame"])
