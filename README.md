# VILUNA

Pracovní prototyp pro kontrolu vzhledu na telefonu. Ukázkové ceny nejsou nabídkou. Místo je předběžné. Bez čísla WhatsApp se zobrazí pouze náhled zprávy.

## Spuštění

Otevřete `dist/index.html` v prohlížeči nebo spusťte `python3 -m http.server 8080 --directory dist`. Web nemá instalační ani sestavovací krok. Pro případný budoucí hosting je výstupní složka `dist`. Před zveřejněním je nutné potvrdit obsah, upravit kontrolu ukázkového režimu a zvážit odebrání značky noindex.

## Obsah

- `dist/config.js` obsahuje ceny, popisy, jméno, místo, pracovní dobu a WhatsApp. Pole `contact.whatsapp` je společné pro obě tlačítka. Pole `studioEmail` aktivuje odkaz mailto u podpisu studia. Po doplnění čísla v mezinárodním formátu obě tlačítka sestaví odkaz se zprávou. Zprávu odešle až uživatel ve WhatsAppu.
- `dist/index.html` obsahuje upravitelný text úvodu. Písmo Cormorant Garamond je dodáno lokálně s licencí v `dist/assets/OFL.txt`.
- `reference/VILUNA-approved.png` je původní předloha mimo veřejnou složku webu. Z ní pochází pracovní obraz bez textu, rozostřené vrstvy a výřez spirály. Maska v pevných souřadnicích zornice chrání odlesk. Na okraji pod odleskem je spirála měkce potlačená, protože předloha nemá oddělené vrstvy.
- Pohyb je řízen běžným posunem stránky. Při omezení pohybu v systému se vypne mrkání, rotace, přiblížení, paralaxa a plynulý přesun z menu.

## Kontrola

`node tests/check.mjs` ověří otisk předlohy, ukázkový režim, syntaxi, odkazy a soubory. V prohlížeči ověřte rozměry 360×640, 393×852, 412×915, orientaci na šířku a počítač. Při posunu dolů a zpět se mění ostrost, světlo a viditelnost textu. Zkontrolujte všechny odkazy menu, obě rezervace a vypnutí animací. Rychlost otáčení je 6° za sekundu.

`node tests/motion.mjs` ověří časování a přerušení pohybu. Vrstva víčka používá 12 průhledných snímků v `dist/assets/lids.webp` (4 sloupce, 3 řádky). První mrknutí přijde po 5–7 sekundách, další po 8–12 sekundách. Časovač je nezávislý na posunu stránky. Jediné společné rozostření se aplikuje na celý pohyblivý podklad.
