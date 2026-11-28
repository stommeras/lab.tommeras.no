---
title: Hvilket hobbitmåltid er det nå?
date: 2026-11-28
status: ferdig
language: TypeScript
tags: [Klokke]
summary: En klokke som viser hvilket av de sju hobbitmåltidene det er nå, og hvor lenge det er til neste.
---

Klokka har sju hobbitmåltider: frokost, andre frokost, elevenses, lunsj, ettermiddagste, middag og kveldsmat. I bøkene står det bare at hobbiter liker seks måltider om dagen, når de får det til. Lista med sju er fra filmen Ringens brorskap, der Pippin ramser opp måltidene. De norske navnene er mine egne, ikke fra en oversettelse. Klokka bruker tiden på maskinen din og sier hvilket måltid det er nå. Det samme måltidet står på en lapp over tallerkenen på arbeidsbenken på forsiden.

Tidene er mine egne gjetninger, og de ligger i én liste i `meals.ts`. Et måltid varer til det neste starter, så kveldsmaten varer over midnatt og helt til frokost klokka sju. Det er den eneste lille fella i logikken, og testen i `meals.test.ts` sjekker den. Kjør den med `bun test`.
