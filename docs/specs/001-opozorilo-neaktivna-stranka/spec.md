# 001 – Opozorilo o neaktivni stranki

## Uporabniška zgodba

**US-11** (funkcionalnost F10): Kot trener želim videti, katere stranke so prenehale beležiti treninge, da jih lahko pravočasno pokličem.

## Zahteve

1. Stranka je **neaktivna**, če v zadnjih **7 dneh** (več kot 7 dni od zadnjega treninga) ni zabeležila nobenega treninga. Mejo 7 dni določa ena konstanta v zaledju.
2. Stranka, ki še nikoli ni zabeležila treninga, je prav tako neaktivna.
3. Upoštevajo se samo aktivne stranke (`isActive`) z vlogo `Client`, ki so dodeljene prijavljenemu trenerju.
4. Zaledje ponudi novo končno točko `GET /api/trainer/inactive-clients`, dostopno samo vlogi `Trainer`.
5. Za vsako neaktivno stranko končna točka vrne ime, priimek, datum zadnjega treninga in število dni od zadnjega treninga (ali da treninga še ni).
6. Seznam je razvrščen od stranke, ki je najdlje neaktivna (stranke brez treninga najprej).
7. Trenerjeva začetna stran (nadzorna plošča) prikaže razdelek »Inactive clients« s seznamom neaktivnih strank. Če neaktivnih strank ni, prikaže sporočilo, da so vse stranke aktivne.
8. Opozorilo se izračuna ob vsaki zahtevi in se ne shranjuje v bazo (kot upoštevanje načrta, ADR 0007); sprememba podatkovnega modela ni potrebna.

## Sprejemni kriteriji

1. Stranka, ki več kot 7 dni ni zabeležila treninga, je prikazana na trenerjevi nadzorni plošči.
2. Ob prikazani stranki je izpisano število dni od njenega zadnjega treninga (npr. »12 days since last workout«), pri stranki brez treninga pa »No workouts logged yet«.
3. Stranka, ki je zabeležila trening v zadnjih 7 dneh, ni prikazana; opozorilo izgine takoj, ko stranka zabeleži nov trening.
4. Trener vidi opozorila samo za svoje stranke.
5. Zahteva brez prijave vrne 401, zahteva stranke ali administratorja pa 403.
6. Za izračun neaktivnosti in za prikaz obstajajo avtomatski testi; lint in testi v cevovodu so zeleni.

## Izven obsega

- nastavljanje meje dni s strani trenerja,
- e-poštna ali potisna obvestila o neaktivnosti.
