---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Vendor dashboard (?view=vendor)

Scope: the vendor view inside app/page.tsx. Mode: Operate. Primary screen: laptop or desktop at the counter, also used to present the project.
Job: the cook knows which dish to make next; staff call customers whose food is ready. Options per dish (spice, egg, note) must be readable at a glance.
Constraints: status moves one step only (Pending → Preparing → Ready → Completed); polling every 5 s; same Next.js page as the customer app.

## Direction contract

THESIS: The screen splits into two worlds, the kitchen queue to make and the counter board customers read. It refuses the four-equal-columns kanban that every class project ships.
OWN-WORLD: Leaf-green app world. Left is a light canvas of white order slips with dashed rules; Mali numbers in coral; option chips in leaf. Right is a deep leaf-green counter panel with butter-yellow queue numbers at monumental scale. State is shown with tint plus a written label, never a side bar.
STORY: The cook reads the oldest slip first, sees minutes waited and every option, presses one button to start or finish. Staff glance right, call the big number, press handed over.
FIRST VIEWPORT: Left two-thirds: heading "คิวในครัว", three count chips, then slips oldest-first, each with number, wait minutes, customer, item lines with option chips, one action button at the right. Right third: full-height green panel "เรียกรับอาหาร" with ready numbers at ~72px and a handed-over button; footer shows today's completed count.
FORM: kitchen/counter split, position 5 of 6 on the grounded list, seed:4f3ea9832e88f627. Signature move: a ready number lands on the counter board with a short scale-in.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
