# Bestellapp – Al Sultan GmbH

Schlanke Bestellapp auf Basis von HTML, CSS und Vanilla JavaScript. Kunden wählen Produkte und
Mengen, erzeugen einen kopierfertigen Bestelltext und können ihn kopieren oder per E-Mail-Programm
öffnen. Es gibt kein Backend, keine Datenbank, keine Anmeldung, keine Zahlungen und keine Preise.

Repository: https://github.com/adrgrie-lgtm/Altsultan-Apo

## Lokal starten

Es ist keine Installation und kein Build-Schritt nötig.

**Direkt öffnen:** `index.html` im Dateimanager doppelklicken. Die App läuft dann direkt im Browser
(`file://`).

**Alternativ über einen lokalen Webserver:**

```bash
python3 -m http.server 8000
```

Danach `http://localhost:8000` im Browser öffnen.

## Benutzung

1. Bei den gewünschten Produkten eine Menge eintragen. Der Standardwert ist 0.
2. Optional Betrieb, Ansprechpartner, E-Mail, Telefon, Lieferadresse, Lieferdatum, Lieferzeitraum
   und Bemerkungen ausfüllen.
3. Auf **Bestellung erzeugen** klicken.
4. Den erzeugten Text mit **Text kopieren** in die Zwischenablage kopieren oder mit
   **E-Mail öffnen** im E-Mail-Programm öffnen.

Die E-Mail wird nicht automatisch versendet. Sie wird nur als Entwurf im E-Mail-Programm geöffnet.
Bitte dort prüfen und selbst absenden. Nach jeder Änderung an den Eingaben muss die Bestellung neu
erzeugt werden.

## Regeln und Prüfung

- Mindestens ein Produkt muss eine Menge größer als 0 haben.
- Mengen müssen ganze Zahlen ab 0 sein. Leere, negative oder dezimale Angaben werden abgelehnt.
- Alle Kontakt- und Lieferangaben sind optional.
- Die E-Mail-Adresse wird auf ein gültiges Format geprüft, sofern sie ausgefüllt ist.
- Das Lieferdatum wird auf ein gültiges Datum geprüft, sofern es ausgefüllt ist.
- Fehlermeldungen erscheinen gesammelt oben im Formular und direkt am betroffenen Feld.
- Leere optionale Angaben stehen im Bestelltext als „nicht angegeben“, leere Bemerkungen als „Keine“.

## Aufbau des Bestelltexts

```text
BESTELLUNG
==========

KUNDENDATEN
Betrieb: ...
Ansprechpartner: ...
E-Mail: ...
Telefon: ...

LIEFERUNG
Lieferadresse: ...
Lieferdatum: ...
Gewünschter Lieferzeitraum: ...

PRODUKTE
2 × Fladenbrot
1 × Maruk Käse

Gesamtanzahl: 3 Einheiten

BEMERKUNGEN
Keine
```

Jede Produktzeile hat das Format `Menge × Produkt`. Die Gesamtanzahl ist die Summe aller
eingegebenen Mengen.

## E-Mail und Daten

- Die E-Mail wird über einen `mailto:`-Link mit Betreff und codiertem Bestelltext geöffnet.
- Empfängeradresse: `alszltanggesundesbacken@gmail.com`
  (Quelle: https://github.com/adrgrie-lgtm/alsultan-website, Stand Dezember 2026).
- Die Adresse steht in `app.js` in der Konstante `ORDER_EMAIL`.
- Eingaben werden nicht gespeichert und nicht an einen Server übertragen. Es gibt kein Tracking und
  keine externen Bibliotheken.

## Sortiment

Die Produktliste stammt aus dem vorhandenen Website-Repository und enthält bewusst keine Preise,
Packungsgrößen oder Verfügbarkeiten.

- **Brote:** Fladenbrot, Tanurbrot, Panierbrot, Mashrubrot (Sajjbrot)
- **Brötchen:** Hamburgerbrötchen, Sandwichbrötchen, Brötchen-Mix
- **Süßes & Sonstiges:** Maruk Dattel, Maruk Kokos, Maruk Käse, Sesamstangen

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Aufbau, Produktliste als Mengenfelder, Formularfelder, Ergebnisbereich |
| `styles.css` | Schlichtes, responsives Layout; Systemschriften; keine Animationen |
| `app.js` | Prüfung, Bestelltext, `mailto:`-Link, Kopieren |
| `README.md` | Diese Anleitung |

## Anpassen

- **Produkte:** In `index.html` stehen die Produktzeilen mit `data-product="…"` und den
  zugehörigen Eingabefeldern. Ein neues Produkt braucht dort Label, Mengenfeld und Fehlerabsatz.
- **E-Mail-Adresse:** In `app.js` bei `ORDER_EMAIL` ändern.
- **Farben und Abstände:** In `styles.css` über die CSS-Variablen am Dateianfang.
- **Pflichtfelder:** Alle Kontakt- und Lieferfelder sind optional. Soll ein Feld Pflicht werden,
  muss die Prüfung in `validateForm()` in `app.js` ergänzt werden.
