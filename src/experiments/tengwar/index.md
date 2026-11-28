---
title: Norsk i tengwar
date: 2026-11-28T15:00:00
status: ferdig
language: TypeScript
tags: [Typografi]
summary: Skriv norsk og se det skrevet med tengwar, et av alfabetene Tolkien laget. Hvert tegn er en SVG-path jeg har tegnet selv.
---

Tengwar er ikke et alfabet for ett språk. Tolkien laget et system, og hvert språk får sin egen mode som sier hvilke tegn som betyr hvilke lyder. Det finnes ingen offisiell mode for norsk, så jeg har satt sammen en av den vanlige "general use"-varianten.

Konsonantene er tengwar, og vokalene er små tegn (tehtar) over dem. Reglene følger general use slik [Tecendil sin tengwar-håndbok](https://tecendil.com/tengwar-handbook/) beskriver den, og vokaltegnene er de fra Appendix E i den engelske utgaven av The Lord of the Rings:

- En vokal står over konsonanten etter seg. Kommer det ingen konsonant, som på slutten av `gate`, får vokalen en kort stav å stå på. Det er den største forskjellen fra quenya, der vokalen står over konsonanten foran.
- a er tre prikker, e en strek, i en prikk, o en krøll åpen mot høyre (som en c) og u en krøll åpen mot venstre.
- En dobbel konsonant, som i `takk`, er ett tegn med en strek under.
- r er rómen foran en vokal og óre ellers.
- s snus opp-ned når den bærer en vokal, sånn at det blir plass til tegnet.
- Komma er én prikk og punktum to.

Resten er mine egne valg, for det finnes ingen etablert mode for norsk:

- y får to prikker, så den skiller seg fra i.
- Norsk skriver ikke lange vokaler, så de doble tegnene andre modes bruker for dem, er ledige. æ er en åpen e og får dobbel strek. ø er en o med tunga frem og får dobbel krøll. å het `aa` før 1917, så den får hatten (^) som ofte står for lang a.
- Noen bokstavpar er én lyd og får ett tegn: `sj` og `skj` blir harma, som sh på engelsk. `kj` og `tj` blir calma, som ch på engelsk. `gj` og `hj` blir anna, som j, og `ng` blir nwalme.

Ellers er norsken skrevet som den staves, ikke som den uttales, så `hva` får både h og v. Tall og andre tegn står som de er.

Det finnes flere fonter med tengwar, men lisensene er uklare, så jeg tegnet tegnene selv. Det gikk fortere enn jeg trodde, fordi de vanligste tegnene er bygd av samme to deler: en stav og en eller to buer. Staven går ned under linjen, opp over den eller er kort, buen sitter til høyre eller venstre, og den er åpen eller lukket. Koden lager de 16 tegnene jeg trenger fra den tabellen. Bare rómen, l, s og h er tegnet for hånd, og formene sjekket jeg mot en tabell på Wikimedia Commons.
