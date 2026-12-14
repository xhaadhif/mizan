"""Security tests for mizan_server.py against an isolated instance on port 8796."""
import json, urllib.request, urllib.error, sys

BASE = "http://127.0.0.1:8796"

def req(path, method="GET", headers=None, body=None):
    r = urllib.request.Request(BASE + path, method=method, headers=headers or {}, data=body)
    try:
        with urllib.request.urlopen(r, timeout=5) as resp:
            return resp.status, dict(resp.headers), resp.read().decode()
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers), e.read().decode()

results = []
def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))

# 1) Own page / CLI tools on localhost are trusted
s, h, b = req("/api/info")
check("local tool (no Origin) trusted for /api/info", s == 200 and "pairCode" in b, s)
s, h, b = req("/api/info", headers={"Origin": "http://127.0.0.1:8796", "Sec-Fetch-Site": "same-origin"})
check("own page (same-origin) trusted", s == 200, s)
check("no wildcard CORS header", "Access-Control-Allow-Origin" not in h, h.get("Access-Control-Allow-Origin"))

# 2) A malicious website open in the browser
evil = {"Origin": "https://evil.example", "Sec-Fetch-Site": "cross-site"}
s, h, b = req("/api/export", headers=evil)
check("cross-site cannot export data", s == 401, s)
s, h, b = req("/api/info", headers=evil)
check("cross-site cannot read pair PIN", s == 401 and "pairCode" not in b, s)
s, h, b = req("/api/factory-reset", "POST", headers=dict(evil, **{"Content-Type": "text/plain"}), body=b"{}")
check("cross-site cannot factory-reset", s == 403, s)
s, h, b = req("/api/shutdown", "POST", headers=evil, body=b"")
check("cross-site cannot shut down server", s == 403, s)

# 3) DNS rebinding (attacker domain resolving to 127.0.0.1)
s, h, b = req("/api/info", headers={"Host": "attacker.example:8796"})
check("DNS-rebinding Host rejected", s == 401, s)

# 4) Correct PIN works from a non-trusted context
pin = json.loads(req("/api/info")[2])["pairCode"]
s, h, b = req("/api/info", headers=dict(evil, **{"X-Mizan-Token": pin}))
check("correct PIN accepted", s == 200, s)

# 5) PIN brute force lockout (5 wrong -> 429, even with correct PIN afterwards)
codes = []
for i in range(6):
    s, _, _ = req("/api/info", headers=dict(evil, **{"X-Mizan-Token": "000000" if pin != "000000" else "111111"}))
    codes.append(s)
check("wrong PINs -> 401 then 429 lockout", codes[:4] == [401] * 4 and codes[5] == 429, codes)
s, _, _ = req("/api/info", headers=dict(evil, **{"X-Mizan-Token": pin}))
check("locked out even with correct PIN", s == 429, s)

# 6) Static app still served
s, h, b = req("/")
check("app index served", s == 200 and "<html" in b.lower(), s)

for n, ok, d in results:
    print(("PASS " if ok else "FAIL ") + n + ("" if ok else f"  -> {d}"))
print(f"{sum(ok for _, ok, _ in results)}/{len(results)} passed")
