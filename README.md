# VILUNA

Pracovní prototyp pro kontrolu vzhledu na telefonu. Ukázkové ceny nejsou nabídkou. Kontakty jsou prázdné a rezervace otevře pouze náhled zprávy.

## Spuštění

Otevřete `dist/index.html` v prohlížeči nebo spusťte `python3 -m http.server 8080 --directory dist`. Web nemá instalační ani sestavovací krok. Pro případný budoucí hosting je výstupní složka `dist`. Před zveřejněním je nutné potvrdit obsah, upravit kontrolu ukázkového režimu a zvážit odebrání značky noindex.

## Obsah

- `dist/config.js` obsahuje ceny, popisy, jméno, místo, pracovní dobu a WhatsApp. Po doplnění čísla v mezinárodním formátu obě tlačítka sestaví odkaz se zprávou. Zprávu odešle až uživatel ve WhatsAppu.
- `dist/index.html` obsahuje upravitelný text úvodu. Písmo Cormorant Garamond je dodáno lokálně s licencí v `dist/assets/OFL.txt`.
- `reference/VILUNA-approved.png` je původní předloha mimo veřejnou složku webu. Z ní pochází pracovní obraz bez textu, rozostřené vrstvy a výřez spirály. Maska v pevných souřadnicích zornice chrání odlesk. Na okraji pod odleskem je spirála měkce potlačená, protože předloha nemá oddělené vrstvy.
- Pohyb je řízen běžným posunem stránky. Při omezení pohybu v systému se vypne rotace, přiblížení, paralaxa a plynulý přesun z menu.

## Kontrola

`node tests/check.mjs` ověří otisk předlohy, ukázkový režim, syntaxi, odkazy a soubory. V prohlížeči ověřte rozměry 360×640, 393×852, 412×915, orientaci na šířku a počítač. Při posunu dolů a zpět se mění ostrost, světlo a viditelnost textu. Zkontrolujte všechny odkazy menu, obě rezervace a vypnutí animací. Rychlost otáčení je 3° za sekundu.
