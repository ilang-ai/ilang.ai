# -*- coding: utf-8 -*-
"""Read-only drift check of ilang.ai against the canon (2026-12-09).

The site states facts that belong to other repositories: the canon release and its DOI on /spec/ and /faq/, the
products of the canon on the home page with their versions, and the loader version. When the canon or the loader
releases and the site text does not follow, this check fails. It writes nothing.

    python .github/drift_check.py <built site: dist/> <ilang-spec checkout>

Exit 0 when every fact matches, 1 with one line per mismatch otherwise.
"""
import json, os, re, sys, time, urllib.request

SITE, SPEC = sys.argv[1], sys.argv[2]
NAMES = {"soul": "SOUL", "source-book": "Source Book", "mem-forever": "Mem-Forever", "media-chain": "Media Chain",
         "code-chain": "Code Chain", "paper-chain": "Paper Chain"}
COUNT = {1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine"}
bad = []


def read(*p):
    with open(os.path.join(*p), encoding="utf-8") as f:
        return f.read()


def get_json(url):
    for i in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "ilang-site-drift-check/1.0"})
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception as e:  # noqa: BLE001
            err = e
            time.sleep(5 * (i + 1))
    raise SystemExit("could not read %s: %s" % (url, err))


def check(cond, msg):
    print(("ok   " if cond else "DRIFT ") + msg)
    if not cond:
        bad.append(msg)


# 1. the canon release on /spec/ and /faq/
cff = read(SPEC, "CITATION.cff")
ver = re.search(r'^version:\s*"?([^"\s]+)"?', cff, re.M).group(1)
date = re.search(r'^date-released:\s*"?([0-9-]+)"?', cff, re.M).group(1)
spec_html, spec_md = read(SITE, "spec", "index.html"), read(SITE, "spec", "index.md")
faq_html, faq_md = read(SITE, "faq", "index.html"), read(SITE, "faq", "index.md")
for name, text in (("spec/index.html", spec_html), ("spec/index.md", spec_md)):
    check("Its latest release is %s (%s)" % (ver, date) in text, "%s names the canon release %s (%s)" % (name, ver, date))
for name, text in (("faq/index.html", faq_html), ("faq/index.md", faq_md), ("llms-full.txt", read(SITE, "llms-full.txt"))):
    check("its latest release is %s (%s)" % (ver, date) in text, "%s names the canon release %s (%s)" % (name, ver, date))
check('<meta name="citation_publication_date" content="%s">' % date.replace("-", "/") in spec_html,
      "spec/index.html citation_publication_date is %s" % date.replace("-", "/"))
z = get_json("https://zenodo.org/api/records?q=conceptrecid:21821452&sort=mostrecent&size=1&all_versions=true")
hit = z["hits"]["hits"][0]
if hit["metadata"].get("version") == ver:
    check('<meta name="citation_doi" content="%s">' % hit["doi"] in spec_html, "spec/index.html citation_doi is %s" % hit["doi"])
else:
    print("note Zenodo's newest version is %s, the canon says %s; the DOI is checked on a later run"
          % (hit["metadata"].get("version"), ver))

# 2. the products of the canon on the home page
products = []
for d in sorted(os.listdir(os.path.join(SPEC, "products"))):
    p = os.path.join(SPEC, "products", d)
    if not os.path.isdir(p):
        continue
    vers = []
    for f in os.listdir(p):
        if f.endswith(".ilang.md") and f != "ACCEPTANCE.ilang.md":
            m = re.search(r"\[VERSION:([^\]]+)\]", read(p, f))
            if m:
                vers.append(m.group(1))
    if vers:
        products.append((d, max(vers, key=lambda v: [int(x) for x in re.findall(r"\d+", v)])))
home_html, home_md = read(SITE, "index.html"), read(SITE, "index.md")
art_html = home_html[home_html.index('id="artifacts"'):home_html.index("</ul>", home_html.index('id="artifacts"'))]
art_md = home_md[home_md.index("## Artifacts"):home_md.index("\n## ", home_md.index("## Artifacts") + 3)]
n = len(products)
check("%s iLang documents from the canon" % COUNT.get(n, n) in art_html, "index.html says %s documents" % COUNT.get(n, n))
check("%s iLang documents from the canon" % COUNT.get(n, n) in art_md, "index.md says %s documents" % COUNT.get(n, n))
check(art_html.count('<li><p class="nm">') == n, "index.html lists %d product cards (found %d)" % (n, art_html.count('<li><p class="nm">')))
check(len(re.findall(r"(?m)^- ", art_md)) == n, "index.md lists %d products (found %d)" % (n, len(re.findall(r"(?m)^- ", art_md))))
for d, v in products:
    label = "%s %s" % (NAMES.get(d, d), v)
    check(">%s</a>" % label in art_html, "index.html card reads %s" % label)
    check("- %s (" % label in art_md, "index.md item reads %s" % label)

# 3. the loader version
loader = get_json("https://pypi.org/pypi/ilang-protocol/json")["info"]["version"]
check("<span>pip · npm</span><span>v%s</span>" % loader in home_html, "index.html loader is v%s" % loader)
check("(pip · npm, v%s)" % loader in home_md, "index.md loader is v%s" % loader)

print("%d drift(s)" % len(bad))
sys.exit(1 if bad else 0)
