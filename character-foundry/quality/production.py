"""Narrow evidence adapters. Never inherit group-level passes as individual credit."""
import re

from policy import evaluate


def oar_contact(log, row):
    if (row["name"], row["tab"]) != ("Oarsman", "Village"):
        return None
    block = log.partition("Checking village-oars\n")[2].partition("\nChecking ")[0]
    pattern = (r"^  rendered pad gap (-?\d+\.\d+) to (-?\d+\.\d+) mm, "
               r"rendered seat offset (\d+\.\d+) mm$")
    matches = re.findall(pattern, block, re.MULTILINE)
    if len(matches) != 1:
        return None
    low, high, seat = map(float, matches[0])
    if low > high:
        raise ValueError("Reversed pad gap range")
    sample = dict(samples=1, metrics=dict(penetration_mm=max(0, -low), gap_mm=max(0, high)))
    level, issues = evaluate("contact", sample)
    return dict(check="village-oars", rendered_gap_mm=[low, high], seat_offset_mm=seat,
                status=level, issues=issues)


def scoped_results(rows, log, checks):
    """Retain named test output and original units. Only supporting evidence, never a pass."""
    from ast import literal_eval
    from collections import defaultdict
    import json

    index = defaultdict(list)
    visitors = [i for i, row in enumerate(rows) if row["tab"] == "ISG" and row["kind"] == "Human"]

    def lines(name):
        record = checks.get(name)
        if not isinstance(record, dict) or record.get("status") != "pass":
            return []
        body = log.partition(f"Checking {name}\n")[2].partition(f"\n{name} {{'status':")[0]
        return body.splitlines()

    def lookup(tab, name):
        matches = [i for i, r in enumerate(rows) if (r["tab"], r["name"]) == (tab, name)]
        if len(matches) != 1:
            raise ValueError("Ambiguous appearance")
        return matches[0]

    def add(i, suite, categories, metrics):
        if type(i) is not int or not 0 <= i < len(rows):
            raise ValueError("Invalid production appearance")
        index[i].append(dict(check=suite, categories=categories.split(), readings=metrics))

    for name in ("visitors", "visitor-stride"):
        for line in lines(name):
            record = json.loads(line)
            visitor = record["id"]
            if type(visitor) is not int or not 1 <= visitor <= len(visitors):
                raise ValueError("Unknown visitor")
            categories = "joints contact" if name == "visitors" else "motion"
            add(visitors[visitor-1], name, categories, record)
    for name in ("campus-grading", "campus-pours"):
        for line in lines(name):
            for record in literal_eval(line):
                add(record["cast"], name, "contact motion", record)
    for line in lines("campus-crates"):
        record = literal_eval(line)
        add(record["index"], "campus-crates", "joints hands contact motion", record)
    for line in lines("freight-roll"):
        record = literal_eval(line)
        candidates = [i for i in (102, 104, 109, 243, 245, 250)
                      if (rows[i]["tab"], rows[i]["name"]) == (record["edition"], record["name"])]
        if len(candidates) != 1:
            raise ValueError("Unmatched freight record")
        add(candidates[0], "freight-roll", "contact motion", record)
    for line in lines("museum-pack"):
        visitor, data = line.split(" {", 1)
        add(lookup("ISG", visitor), "museum-pack", "clothing contact", json.loads("{"+data))
    for line in lines("hero-hands"):
        for key, metrics in literal_eval(line).items():
            add(lookup("Heroes", key.split()[0]), "hero-hands", "hands", {key: metrics})
    for line in lines("astra-hands"):
        record = json.loads(line)
        add(lookup("Astra", record["name"]), "astra-hands", "hands", record)
    for line in lines("servo"):
        for record in literal_eval(line):
            add(lookup(record["name"].split()[0], "Hummin"), "servo", "hands", record)
    for line in lines("guide-portrait"):
        record = literal_eval(line)
        add(lookup("Astra", record["name"]), "guide-portrait", "motion", record)
    for name in ("wildlife-perch", "wildlife-waterfowl", "campus-herd"):
        for line in lines(name):
            key, detail = line.split(" ", 1)
            i = int(key)
            if rows[i]["kind"] != "Wildlife":
                raise ValueError("Unexpected wildlife mapping")
            add(i, name, "contact motion", detail)
    return index
