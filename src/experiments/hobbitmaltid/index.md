---
title: Hvilket hobbitmåltid er det nå?
date: 2026-11-28
status: ferdig
language: TypeScript
tags: [Klokke]
summary: En klokke som viser hvilket av de sju hobbitmåltidene det er nå, og hvor lenge det er til neste.
---

Hobbiter spiser sju ganger om dagen: frokost, andre frokost, elevenses, lunsj, ettermiddagste, middag og kveldsmat. Klokka bruker tiden på maskinen din og sier hvilket måltid det er nå.

Tidene er mine egne gjetninger, og de ligger i én liste i `meals.ts`. Et måltid varer til det neste starter, så kveldsmaten varer over midnatt og helt til frokost klokka sju. Det er den eneste lille fella i logikken, og testen i `meals.test.ts` sjekker den. Kjør den med `bun test`.
