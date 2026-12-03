---
title: Alt skjer når du scroller
date: 2026-11-24
status: pågår
language: TypeScript
tags: [Animasjon, 3D, Layout]
summary: En side i stil med de overdrevne scroll-sidene du ser på TikTok. 14 000 punkter skifter form, kort flyr inn fra alle kanter og tekst skjeiver seg når du scroller fort.
---

Du har sikkert sett dem: produktsider der ting snurrer i 3D, kort flyr inn fra alle kanter og hele siden lever mens du scroller. Jeg ville se hvor langt jeg kom uten et animasjonsbibliotek.

Hver seksjon er en høy boks med en scene som står fast med `position: sticky` mens du scroller gjennom den. Én løkke med `requestAnimationFrame` regner ut hvor langt du har kommet i hver seksjon, et tall fra 0 til 1, og skriver det til `--p` på seksjonen. Tallet glir etter scrollen i stedet for å hoppe, så alt får litt treghet. Resten er CSS: hver bokstav, hvert kort og hver tekstlinje regner ut sin egen transform fra `--p` med `calc()` og `clamp()`. Kortstokken bruker for eksempel `clamp(0, (var(--p) - var(--k) * 0.05) / 0.28, 1)` for å la hvert kort lande litt etter det forrige.

Bak alt ligger 14 000 punkter i three.js, 7000 på en smal skjerm. Hvert punkt har sju posisjoner, én per form: kule, knute, galakse, bølge, kube, DNA og ring. Vertex shaderen blander mellom dem, så JavaScript sender bare hvilken form vi er på, som ett tall per frame. Hvert punkt har sin egen forsinkelse og et lite hopp ut midt i overgangen, så formene går over i hverandre som en sverm.

To ting trengte JavaScript utover `--p`. Kortene som går sidelengs vender seg etter hvor langt de er fra midten av skjermen, og det avhenger av bredden på skjermen. Og farten du scroller med, som får tekstlinjene til å skjeive seg.

Med redusert bevegelse står siden av til du slår den på.
