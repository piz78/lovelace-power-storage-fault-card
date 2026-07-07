# Power Storage Fault Card

Eine Lovelace-Card für Home Assistant, die Fehlerperioden der RCT Power Hausbatterie übersichtlich darstellt.

![Beispiel-Screenshot](rct-storage-fault-cart.jpg)

## Features

- **Zeitleiste** mit farbiger Übersicht (grün = OK, rot = Fehler, grau = nicht verfügbar)
- **Fehlerperioden-Liste** mit Start-Zeitpunkt, Dauer und **lesbarer Fehlerbeschreibung** auf Deutsch
- Fehlercode-Dekodierung basierend auf der offiziellen [rctclient-Dokumentation](https://github.com/svalouch/python-rctclient)
- Konfigurierbares Zeitfenster (Standard: 7 Tage)
- Kein Build-Schritt nötig – direkt einsatzbereit

## Installation

### Manuell

1. Datei `power-storage-fault-card.js` in den Ordner `config/www/` kopieren
2. In Home Assistant unter **Einstellungen → Dashboard → Ressourcen** die folgende Ressource hinzufügen:
   - URL: `/local/power-storage-fault-card.js`
   - Typ: `JavaScript-Modul`
3. Browser-Cache leeren und Dashboard neu laden

### Via HACS

1. HACS → Benutzerdefinierte Repositories → dieses Repository hinzufügen
2. In HACS installieren
3. Dashboard neu laden

## Konfiguration

```yaml
type: custom:power-storage-fault-card
entity: sensor.rct_power_storage_faults
title: RCT Batterie Fehler        # optional
hours_to_show: 168                 # optional, Standard: 168 (7 Tage)
```

### Parameter

| Parameter | Typ | Standard | Beschreibung |
|-----------|-----|---------|--------------|
| `entity` | string | – | **Pflicht.** Sensor-Entity-ID des Fehlersensors |
| `title` | string | `RCT Power Storage Fehler` | Kartenüberschrift |
| `hours_to_show` | number | `168` | Anzahl Stunden, die die Zeitleiste abdeckt |

## Fehlercodes

Die RCT Power Integration in Home Assistant stellt den `storage_faults`-Sensor als Binärstring bereit (Verkettung von vier 32-Bit-OIDs via `fault[0-3].flt`). Die Card dekodiert diesen String automatisch und zeigt den Klartext-Fehlernamen an, z. B.:

| Rohwert | Dekodiert |
|---------|-----------|
| `0000` | OK |
| `0001000000000000000000` | Interner Batteriefehler (Bit 114) |
| `0001000000000000010000` | Interner Batteriefehler, Hardware-Stop durch PWM-Logik (Bit 114, 100) |

Alle 130 Fehlercodes (Bit 0–129) sind in der Card eingebettet.

## Hinweise

- Der Zustand `unavailable` des Sensors bedeutet, dass das Gerät gerade nicht erreichbar ist – **kein Fehler**
- Die Zeitleiste aktualisiert sich alle 5 Minuten (History-API)
- Der aktuelle Zustand-Badge aktualisiert sich in Echtzeit
