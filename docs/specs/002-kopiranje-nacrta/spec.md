# 002 – Kopiranje načrta

## Uporabniška zgodba

**US-13** (funkcionalnost F12): Kot trener želim kopirati obstoječi načrt kot nov osnutek, da mi podobnega načrta ni treba sestavljati iz praznega.

## Zahteve

1. Trener lahko kopira katerikoli svoj načrt, ne glede na stanje (`Draft`, `Active` ali `Archived`).
2. Pri kopiranju trener izbere stranko kopije med svojimi strankami (lahko je ista ali druga stranka kot pri izvirniku).
3. Kopija je nov načrt s stanjem `Draft` in ima enake vadbene dneve, vaje, vrstni red, ciljne serije, ponovitve, teže in opombe kot izvirnik. Naslov kopije je naslov izvirnika s pripono » (copy)«, cilj ostane enak.
4. Izvirni načrt se ne spremeni.
5. Zaledje ponudi končno točko `POST /api/plans/:id/copy` s telesom `{ clientId }`, dostopno samo vlogi `Trainer`, ki vrne ustvarjeno kopijo (status 201).
6. Na seznamu načrtov (»Training plans«) ima vsak načrt gumb »Copy«, ki odpre izbiro stranke in gumb »Create copy«. Po uspešnem kopiranju se odpre urejanje novega osnutka.
7. Sprememba podatkovnega modela ni potrebna.

## Sprejemni kriteriji

1. Trener lahko kopira svoj načrt v kateremkoli stanju; kopija ima stanje `Draft`.
2. Kopija ima enake vadbene dneve, vaje, ciljne vrednosti in opombe kot izvirnik.
3. Kopirati je mogoče samo za svojo stranko; za tujo stranko zaledje vrne 403.
4. Kopiranje tujega načrta vrne 403, neobstoječega pa 404.
5. Izvirni načrt ostane nespremenjen; kopija stranki ni vidna, dokler ni objavljena (velja že obstoječe pravilo za osnutke).
6. Zahteva brez prijave vrne 401, zahteva stranke pa 403.
7. Za kopiranje in obrazec obstajajo avtomatski testi; lint in testi v cevovodu so zeleni.

## Izven obsega

- kopiranje načrtov drugih trenerjev,
- kopiranje več načrtov naenkrat.
