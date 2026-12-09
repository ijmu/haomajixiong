#!/usr/bin/env python3
"""Probe Cloudflare Email Routing state for laicai.us.ci (read-only)."""
import json, sys, urllib.request
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import dynamic_credential_entry

ACCT = "885b67a687ba40c44f45de2ba0864a3b"
tok = dynamic_credential_entry("custom.cloudflare")["surrogate"]

def call(method, path, body=None):
    req = urllib.request.Request(
        "https://api.cloudflare.com/client/v4" + path,
        method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, json.load(e)

st, z = call("GET", "/zones?name=laicai.us.ci")
print("zones", st, json.dumps(z.get("result"), ensure_ascii=False)[:400])
if not z.get("result"):
    sys.exit(1)
zid = z["result"][0]["id"]
print("zone_id", zid)
st, r = call("GET", f"/zones/{zid}/email/routing")
print("routing", st, json.dumps(r, ensure_ascii=False)[:600])
st, r = call("GET", f"/zones/{zid}/email/routing/rules")
print("rules", st, json.dumps(r.get("result"), ensure_ascii=False)[:800])
st, r = call("GET", f"/accounts/{ACCT}/email/routing/addresses")
print("addresses", st, json.dumps(r.get("result"), ensure_ascii=False)[:800])
