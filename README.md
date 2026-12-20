# WikiComplete

**Vilka platser behöver faktiskt ett nytt foto?** WikiComplete ska hjälpa dig att svara på det under en promenad. Välj en plats på kartan, jämför med bilder på Wikimedia Commons och dokumentera det du ser.

**Status** · Planering och testdata. Mobilappen är under planering. Ingen installation eller inloggning behövs för att titta på testunderlaget.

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

- **Fälttestare** · Följ [protokollet för två mobiler](https://github.com/salgo60/WikiComplete/issues/7) när det finns en testversion. Dela inga privata GPS-spår eller bilder med känslig platsinformation.
- **Utvecklare** · Börja med [mobilappen](https://github.com/salgo60/WikiComplete/issues/2) eller [formatet för WC-001](https://github.com/salgo60/WikiComplete/issues/3). Se [exempelfrågan](quests/WC-001.json).
- **Lokalkännare** · [Föreslå ett uppdrag](https://github.com/salgo60/WikiComplete/issues/new?template=uppdrag.yml). Vilken fråga kan en person på plats besvara? Vad måste granskas efteråt?

## Teknik och data

Vi planerar en installerbar webbapp (PWA) med TypeScript, React och MapLibre. Wikidata ger objekt och bildstatus, OpenStreetMap ger geometri och Commons ger bildförslag. Bildexpressen används för fortsatt granskning vid datorn. Första versionen ska fungera utan konto och utan skrivningar till externa tjänster.

Testpunkterna kommer från Wikidata (CC0) via Bildexpressen 2.7.0 den 20 december 2026. Ledavstånd har beräknats med [Gotlandsleden, relation 166847](https://www.openstreetmap.org/relation/166847) via Waymarked Trails, © [OpenStreetMaps bidragsgivare, ODbL](https://www.openstreetmap.org/copyright). Aktuell bildstatus kan skilja sig från testfilen.

[Ursprungsdiskussion](https://github.com/salgo60/LD4LinkedDataNeedsLinkedPeople/issues/6) · [StreetComplete](https://github.com/streetcomplete/StreetComplete) · [Bildexpressen](https://github.com/salgo60/LD4LinkedDataNeedsLinkedPeople/issues/1)
