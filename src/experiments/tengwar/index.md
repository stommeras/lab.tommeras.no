---
title: Norsk i tengwar
date: 2026-11-28
status: ferdig
language: TypeScript
tags: [Typografi]
summary: Skriv norsk og se det skrevet med tengwar, alfabetet Tolkien laget for alvene. Hvert tegn er en SVG-path jeg har tegnet selv.
---

Tengwar er ikke et alfabet for ett språk. Tolkien laget et system, og hvert språk får sin egen mode som sier hvilke tegn som betyr hvilke lyder. Det finnes ingen offisiell mode for norsk, så jeg har satt sammen en av den vanlige "general use"-varianten.

Konsonantene er tengwar, og vokalene er små tegn (tehtar) over dem:

- En vokal står over konsonanten foran seg. Mange norske ord slutter på vokal, som `gate` og `jente`, så da får de fleste vokalene en konsonant å sitte på. Står det ingen konsonant foran, eller den er opptatt, får vokalen en kort stav å stå på.
- a er tre prikker, e en strek, i en prikk, o en krøll mot høyre og u en krøll mot venstre. y er to prikker, som i sindarin.
- Norsk skriver ikke lange vokaler, så tegnene andre modes bruker for dem, er ledige. æ er en åpen e og får dobbel strek. ø er en o med tunga frem og får dobbel krøll. å het `aa` før 1917, så den får hatten (^) som ofte står for lang a.
- En dobbel konsonant, som i `takk`, er ett tegn med en strek under.
- `s` snus opp-ned når den bærer en vokal, sånn at det blir plass til tegnet.
- Noen bokstavpar er én lyd og får ett tegn: `kj` og `tj` blir calma, `sj` og `skj` blir harma, `gj` og `hj` blir anna, og `ng` blir nwalme.

Resten er skrevet som det staves, ikke som det uttales, så `hva` får både h og v. Tall og andre tegn står som de er.

Det finnes flere fonter med tengwar, men lisensene er uklare, så jeg tegnet tegnene selv. Det gikk fortere enn jeg trodde, fordi de vanligste tegnene er bygd av samme to deler: en stav og en eller to buer. Staven går ned under linjen, opp over den eller er kort, buen sitter til høyre eller venstre, og den er åpen eller lukket. Koden lager de 15 tegnene jeg trenger fra den tabellen, og bare r, l, s og h er tegnet for hånd.
