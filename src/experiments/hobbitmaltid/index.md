---
title: Hvilket hobbitmåltid er det nå?
date: 2026-11-28
status: ferdig
language: TypeScript
tags: [Klokke]
summary: En klokke som viser hvilket av de sju hobbitmåltidene det er nå, og hvor lenge det er til neste.
---

Klokka har sju hobbitmåltider: frokost, andre frokost, elevenses, lunsj, ettermiddagste, middag og kveldsmat. Navnene er mine egne, ikke fra en norsk oversettelse av bøkene. Klokka bruker tiden på maskinen din og sier hvilket måltid det er nå.

Tidene er mine egne gjetninger, og de ligger i én liste i `meals.ts`. Et måltid varer til det neste starter, så kveldsmaten varer over midnatt og helt til frokost klokka sju. Det er den eneste lille fella i logikken, og testen i `meals.test.ts` sjekker den. Kjør den med `bun test`.
