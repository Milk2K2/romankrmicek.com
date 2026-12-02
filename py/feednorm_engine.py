import csv, io, re, json, yaml

def num(v):
    s = re.sub(r"[^0-9,.\-]", "", str(v))
    if "," in s and "." not in s:
        s = s.replace(",", ".")
    else:
        s = s.replace(",", "")
    try:
        return float(s)
    except ValueError:
        return None

COND = re.compile(r"^\s*([\w.]+)\s*(==|!=|<=|>=|<|>)\s*(.+?)\s*$")

def matches(row, cond):
    m = COND.match(str(cond))
    if not m:
        raise ValueError(f'can\'t read drop_if rule: {cond}')
    col, op, val = m.groups()
    val = val.strip("\"'")
    cell = row.get(col, "")
    a, b = num(cell), num(val)
    if a is not None and b is not None and op in ("<", ">", "<=", ">="):
        cell, val = a, b
    return {"==": cell == val, "!=": cell != val, "<": cell < val, ">": cell > val,
            "<=": cell <= val, ">=": cell >= val}[op]

NUMERIC = ("divide", "multiply", "markup", "round")

def apply(v, rule):
    if any(k in rule for k in NUMERIC) or rule.get("type") == "number":
        n = num(v)
        if n is None:
            return None
        if "divide" in rule: n /= float(rule["divide"])
        if "multiply" in rule: n *= float(rule["multiply"])
        if "markup" in rule: n *= float(rule["markup"])
        if "round" in rule: n = round(n, int(rule["round"]))
        return n
    v = str(v)
    for a, b in (rule.get("replace") or {}).items():
        v = v.replace(str(a), str(b))
    case = rule.get("case")
    if case == "title": v = v.title()
    elif case == "upper": v = v.upper()
    elif case == "lower": v = v.lower()
    if "prefix" in rule: v = f'{rule["prefix"]}{v}'
    return v

def run(csv_text, cfg_text):
    cfg = yaml.safe_load(cfg_text) or {}
    reader = csv.DictReader(io.StringIO(csv_text.strip()), delimiter=cfg.get("delimiter", ","))
    rows = [{(k or "").strip(): (v or "").strip() for k, v in r.items()} for r in reader]
    cols = reader.fieldnames or []
    out, warnings, dropped = [], [], 0
    for field, rule in (cfg.get("map") or {}).items():
        src = rule if isinstance(rule, str) else (rule or {}).get("from")
        if src and src not in cols:
            warnings.append(f'"{field}": column "{src}" is not in the file')
    for i, r in enumerate(rows, 2):
        if any(matches(r, c) for c in (cfg.get("drop_if") or [])):
            dropped += 1
            continue
        rec = {}
        for field, rule in (cfg.get("map") or {}).items():
            rule = {"from": rule} if isinstance(rule, str) else (rule or {})
            v = r.get(rule.get("from"), "") if rule.get("from") else rule.get("value", "")
            if v == "" and "default" in rule:
                v = rule["default"]
            v = apply(v, rule) if v != "" else ""
            if v is None:
                warnings.append(f'line {i}: "{field}" is not a number')
                v = ""
            rec[field] = v
        for f in cfg.get("required") or []:
            if rec.get(f) in ("", None):
                warnings.append(f'line {i}: required field "{f}" is empty')
        out.append(rec)
    return json.dumps({"rows": out, "warnings": warnings, "dropped": dropped, "total": len(rows)})
