# WikiComplete

**Vilka platser behöver faktiskt ett nytt foto?** WikiComplete ska hjälpa dig att svara på det under en promenad. Välj en plats på kartan, jämför med bilder på Wikimedia Commons och dokumentera det du ser.

**Status** · 0.1.2 är en första testversion, inte färdigverifierad på fysiska telefoner. [Öppna WikiComplete på GitHub Pages](https://salgo60.github.io/WikiComplete/) (när publiceringen har lyckats). Ingen inloggning krävs.

[Roadmap](https://github.com/salgo60/WikiComplete/issues/1) · [Karta över tre stopp i Visby](examples/visby.geojson) · [Mobiltestet](https://github.com/salgo60/WikiComplete/issues/7) · [Rapportera ett fälttest](https://github.com/salgo60/WikiComplete/issues/new?template=falttest.yml)

## Börja i Visby

I [Bildexpressens sparade Visbyutsnitt](https://github.com/salgo60/LD4LinkedDataNeedsLinkedPeople/issues/1#issuecomment-7888667831) saknade 137 av 391 objekt en bild på Wikidata inom 250 meter från Gotlandsleden. En del kan redan finnas avbildade på Commons. Här är tre att prova med.

| Stopp | Wikidata | Ungefärligt avstånd till leden |
|---|---|---:|
| 1 | [Ljungbergska huset](https://www.wikidata.org/wiki/Q10570878) | 146 m |
| 2 | [Kv Gråbrodern 9](https://www.wikidata.org/wiki/Q30315936) | 191 m |
| 3 | [Kvarteret Källaren 3](https://www.wikidata.org/wiki/Q30316085) | 238 m |

Öppna [GeoJSON-filen](examples/visby.geojson) direkt på GitHub. Stoppens ordning är vald för testet. Avstånden är fågelvägen till närmaste ledlinje i det sparade underlaget. Kartan ger ingen vägbeskrivning.

**Första målet** är att Tore i Visby och Magnus i Stockholm ska kunna öppna samma tre stopp på olika telefoner, i samma ordning och med samma kartutsnitt.

## Vill du bidra?

- **Fälttestare** · Följ [protokollet för två mobiler](https://github.com/salgo60/WikiComplete/issues/7) med testversionen 0.1. Dela inga privata GPS-spår eller bilder med känslig platsinformation.
- **Utvecklare** · Börja med [mobilappen](https://github.com/salgo60/WikiComplete/issues/2) eller [formatet för WC-001](https://github.com/salgo60/WikiComplete/issues/3). Se [exempelfrågan](quests/WC-001.json).
- **Lokalkännare** · [Föreslå ett uppdrag](https://github.com/salgo60/WikiComplete/issues/new?template=uppdrag.yml). Vilken fråga kan en person på plats besvara? Vad måste granskas efteråt?

## Teknik och data

0.1 är implementerad som en installerbar webbapp (PWA) med TypeScript, React och MapLibre. Om WebGL saknas används Leaflet som reservkarta. Wikidata ger objekt och bildstatus, OpenStreetMap ger geometri och Commons ger bildförslag. Bildexpressen används för fortsatt granskning vid datorn. Första versionen fungerar utan konto och gör inga skrivningar till externa tjänster. Internet krävs; offlinepaket är planerat för 0.3.

Testpunkterna kommer från Wikidata (CC0) via Bildexpressen 2.7.0 den 20 december 2026. Ledavstånd har beräknats med [Gotlandsleden, relation 166847](https://www.openstreetmap.org/relation/166847) via Waymarked Trails, © [OpenStreetMaps bidragsgivare, ODbL](https://www.openstreetmap.org/copyright). Aktuell bildstatus kan skilja sig från testfilen.

[Ursprungsdiskussion](https://github.com/salgo60/LD4LinkedDataNeedsLinkedPeople/issues/6) · [StreetComplete](https://github.com/streetcomplete/StreetComplete) · [Bildexpressen](https://github.com/salgo60/LD4LinkedDataNeedsLinkedPeople/issues/1)


## Kör lokalt

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

Bygget publiceras via GitHub Actions till Pages när testerna passerar. Se [Actions](https://github.com/salgo60/WikiComplete/actions).

### Fälttest Stockholm · 0.1.2 (22 december 2026)

1. Öppna [WikiComplete](https://salgo60.github.io/WikiComplete/) på telefonen. Kontrollera versionsnumret.
2. Tryck **Nära mig – hitta uppdrag** och godkänn platsåtkomst om du vill. Sökningen startar direkt och visar ogranskade kandidater närmast din position först. Vid nekad platsåtkomst, välj Stockholm manuellt.
3. Välj **Nästa uppdrag**, granska Wikidata och Commons. Notera motivet eller välj Osäker. Kontrollera att antalet kvar minskar.
4. Välj **Nästa uppdrag** igen för ett nytt uppdrag. Testa omstart av webbläsaren: svar ska vara lokalbehållna.
5. Exportera lokala svar som JSON och rapportera bara relevant fel i [mobiltestet #7](https://github.com/salgo60/WikiComplete/issues/7). Dela inte privata GPS-uppgifter.

Sökningen skickar ett till tre decimaler avrundat kartcentrum till Wikidata. Exakt position används för lokala fågelvägsavstånd och lagras inte. Karttjänster ser vilka kartutsnitt de ombeds leverera. Appen gör inga externa ändringar.

### Testa 0.1

1. Öppna sparat Visbyexempel och lägg till de tre stoppen i ordning. Välj Dela rundan och öppna länken i en ny webbläsarprofil.
2. Vänd ordningen, testa en trasig länk och kontrollera att rundan behålls.
3. Välj en punkt och sök bildkandidater på Commons inom vald radie eller efter namn. Kontrollera filbeskrivningen och spara ett svar lokalt.
4. Prova Stockholm och SAT med automatisk sökning kring valt kartutsnitt. Live-sökningen är en cirkel (max 100 kandidater), inte en sökning längs en vandringsled.
5. Prova nekad platsåtkomst. Manuell kartvy och lista fungerar fortfarande.

GPS sparas inte; avstånd till dig räknas lokalt. Delningslänken innehåller enbart formatversion, uppdrags-id/version, ordnade Q-nummer, kartutsnitt, eventuellt led-id, radie och läge. När kartcentrum ligger vid aktuell GPS-position ersätts centrum med första stoppet. Platsobservationer lagras i webbläsaren separat från delningslänken. Externa tjänster kan begränsa eller neka sökningar.

**Teststatus:** tio automatiska modelltester kontrollerar format, ordning, dataminimering, avstånd, testdata och prioritering av öppna fotouppdrag. 0.1.2 kräver fortfarande mobilacceptanstest. Publicerad 0.1.0 provades i en molnwebbläsare: delning mellan flikar, omvänd ordning och riktig Commons-sökning med 20 bildförslag fungerade. WebGL saknades; 0.1.1 lägger till rasterreservkarta. Det fysiska mobiltestet i #7 återstår. Inga ändringar på Wikidata, OSM eller Commons.
