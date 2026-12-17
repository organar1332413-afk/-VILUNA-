# VILUNA

Web [VILUNA](https://viluna.pages.dev/). Ukázkové ceny nejsou nabídkou. Místo je předběžné. Obě rezervace již vedou na skutečné číslo WhatsApp.

## Spuštění

Otevřete `dist/index.html` v prohlížeči nebo spusťte `python3 -m http.server 8080 --directory dist`. Web nemá instalační ani sestavovací krok. Cloudflare Pages publikuje složku `dist` z větve `stage1-interactive-prototype`.

## Obsah

- `dist/config.js` obsahuje ceny, popisy, jméno, místo, pracovní dobu a WhatsApp. Pole `contact.whatsapp` je společné pro obě tlačítka. Číslo je v mezinárodním formátu bez znaménka plus a mezer. Pole `studioEmail` nastavuje adresu, oba odkazy mailto a kopírování v dialogu studia. Kontaktní údaje jsou ve veřejném zdrojovém kódu. Zprávu odešle až uživatel ve WhatsAppu.
- `dist/index.html` obsahuje upravitelný text úvodu. Písmo Cormorant Garamond je dodáno lokálně s licencí v `dist/assets/OFL.txt`.
- `reference/VILUNA-approved.png` je původní předloha mimo veřejnou složku webu. Z ní pochází pracovní obraz bez textu, rozostřené vrstvy a výřez spirály. Maska v pevných souřadnicích zornice chrání odlesk. Na okraji pod odleskem je spirála měkce potlačená, protože předloha nemá oddělené vrstvy.
- Pohyb je řízen běžným posunem stránky. Při omezení pohybu v systému se vypne mrkání, rotace, přiblížení, paralaxa a plynulý přesun z menu.

## Kontrola

`node tests/check.mjs` ověří otisk předlohy, kontakty, metadata, ikony, syntaxi, odkazy a soubory. V prohlížeči ověřte rozměry 360×640, 393×852, 412×915, orientaci na šířku a počítač. Při posunu dolů a zpět se mění ostrost, světlo a viditelnost textu. Zkontrolujte všechny odkazy menu, obě rezervace, dialog studia, kopírování adresy a vypnutí animací. Rychlost otáčení je 6° za sekundu.

`node tests/motion.mjs` ověří časování a přerušení pohybu. Vrstva víčka používá 12 průhledných snímků v `dist/assets/lids.webp` (4 sloupce, 3 řádky). První mrknutí přijde po 5–7 sekundách, další po 8–12 sekundách. Časovač je nezávislý na posunu stránky. Jediné společné rozostření se aplikuje na celý pohyblivý podklad.

`node tests/metadata.mjs` ověří omezení indexace náhledu a sestavení veřejných adres v paměti. Test nic nezveřejňuje.

## Indexace a obsah

Po změně služeb nebo kontaktu obnovte viditelný text v HTML, strukturovaná data, canonical, Open Graph, robots.txt a sitemap.xml. Před odesláním změn do produkční větve spusťte

```sh
node scripts/metadata.mjs --public-url https://viluna.pages.dev/
node tests/check.mjs
node tests/motion.mjs
node tests/metadata.mjs
```

Pouze pro samostatnou kopii náhledu použijte `node scripts/metadata.mjs` bez parametrů. Tím se obnoví zákaz indexace, relativní adresy a prázdná mapa webu. Produkční testy takovou kopii nepřijmou. Ikony a obrázek pro sdílení pocházejí ze schválené předlohy.
