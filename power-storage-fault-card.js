/**
 * RCT Power Storage Fault Card for Home Assistant
 * Visualises fault history of sensor.rct_power_storage_faults over a
 * configurable time window with human-readable fault descriptions.
 *
 * Fault code source: https://github.com/svalouch/python-rctclient
 */

// Fault names indexed by overall bit position (0–129)
// Four 32-bit OIDs: fault[0].flt (bits 0-31), fault[1].flt (32-63),
//                   fault[2].flt (64-95), fault[3].flt (96-127), + extended
const FAULT_NAMES = [
  /* 0  */ 'TRAP aufgetreten',
  /* 1  */ 'RTC kann nicht konfiguriert werden',
  /* 2  */ 'RTC 1Hz Signal-Timeout',
  /* 3  */ 'Hardware-Stop durch 3,3V-Fehler',
  /* 4  */ 'Hardware-Stop durch PWM-Logik',
  /* 5  */ 'Hardware-Stop durch Uzk-Überspannung',
  /* 6  */ 'Uzk+ über Grenzwert',
  /* 7  */ 'Uzk- über Grenzwert',
  /* 8  */ 'Drosselung Phase L1 Überstrom',
  /* 9  */ 'Drosselung Phase L2 Überstrom',
  /* 10 */ 'Drosselung Phase L3 Überstrom',
  /* 11 */ 'Pufferkondensator-Spannung',
  /* 12 */ 'Quarzfehler',
  /* 13 */ 'Netzunterspannung Phase 1',
  /* 14 */ 'Netzunterspannung Phase 2',
  /* 15 */ 'Netzunterspannung Phase 3',
  /* 16 */ 'Batterie-Überstrom',
  /* 17 */ 'Relaistest fehlgeschlagen',
  /* 18 */ 'Übertemperatur Platine',
  /* 19 */ 'Übertemperatur Kern',
  /* 20 */ 'Übertemperatur Kühlkörper 1',
  /* 21 */ 'Übertemperatur Kühlkörper 2',
  /* 22 */ 'Leistungsplatine Kommunikationsfehler',
  /* 23 */ 'Leistungsplatinenfehler',
  /* 24 */ 'PWM-Ausgangsports defekt',
  /* 25 */ 'Isolation unzureichend oder implausibel',
  /* 26 */ 'DC-Komponentenstrom Fehler 1',
  /* 27 */ 'DC-Komponentenstrom Fehler 2',
  /* 28 */ 'DSD-Kanal defekt (Stromoffset)',
  /* 29 */ 'RS485-Kommunikationsfehler mit Relaisbox',
  /* 30 */ 'Phasen-zu-Phasen-Überspannung',
  /* 31 */ 'IGBT L1 BH defekt',
  /* 32 */ 'IGBT L1 oben defekt',
  /* 33 */ 'IGBT L1 unten defekt',
  /* 34 */ 'IGBT L2 oben defekt',
  /* 35 */ 'IGBT L2 unten defekt',
  /* 36 */ 'IGBT L3 defekt',
  /* 37 */ 'Langzeitüberspannung Phase 1',
  /* 38 */ 'Langzeitüberspannung Phase 2',
  /* 39 */ 'Langzeitüberspannung Phase 3',
  /* 40 */ 'Überspannung Phase 1 Stufe 1',
  /* 41 */ 'Überspannung Phase 1 Stufe 2',
  /* 42 */ 'Überspannung Phase 2 Stufe 1',
  /* 43 */ 'Überspannung Phase 2 Stufe 2',
  /* 44 */ 'Überspannung Phase 3 Stufe 1',
  /* 45 */ 'Überspannung Phase 3 Stufe 2',
  /* 46 */ 'Überfrequenz Stufe 1',
  /* 47 */ 'Überfrequenz Stufe 2',
  /* 48 */ 'Unterspannung Phase 1 Stufe 1',
  /* 49 */ 'Unterspannung Phase 1 Stufe 2',
  /* 50 */ 'Unterspannung Phase 2 Stufe 1',
  /* 51 */ 'Unterspannung Phase 2 Stufe 2',
  /* 52 */ 'Unterspannung Phase 3 Stufe 1',
  /* 53 */ 'Unterspannung Phase 3 Stufe 2',
  /* 54 */ 'Unterfrequenz Stufe 1',
  /* 55 */ 'Unterfrequenz Stufe 2',
  /* 56 */ 'CPU-Ausnahme: NMI',
  /* 57 */ 'CPU-Ausnahme: HardFault',
  /* 58 */ 'CPU-Ausnahme: MemManage',
  /* 59 */ 'CPU-Ausnahme: BusFault',
  /* 60 */ 'CPU-Ausnahme: UsageFault',
  /* 61 */ 'RTC Stromfehler',
  /* 62 */ 'RTC Schwingungsfehler 1',
  /* 63 */ 'RTC Schwingungsfehler 2',
  /* 64 */ 'RCD-Strom Sprung erkannt',
  /* 65 */ 'RCD-Strom zu hoch 1',
  /* 66 */ 'RCD-Strom zu hoch 2',
  /* 67 */ 'RCD-Strom zu hoch 3',
  /* 68 */ 'Versorgungsspannung +5V anomal',
  /* 69 */ 'Versorgungsspannung -9V anomal',
  /* 70 */ 'Versorgungsspannung +9V anomal',
  /* 71 */ 'Versorgungsspannung +3V3 anomal',
  /* 72 */ 'RDC-Ausfall',
  /* 73 */ 'I2C-Ausfall',
  /* 74 */ 'Frequenzgenerator-Ausfall',
  /* 75 */ 'Kühlkörper-Überspannung',
  /* 76 */ 'Uzk-Überspannung',
  /* 77 */ 'Netzspannung Grenzwert 1 überschritten',
  /* 78 */ 'Netzspannung Grenzwert 2 überschritten',
  /* 79 */ 'Einschaltbedingung Phase 1 Spannung',
  /* 80 */ 'Einschaltbedingung Phase 1 Frequenz',
  /* 81 */ 'Einschaltbedingung Phase 1 Spannung 2',
  /* 82 */ 'Einschaltbedingung Phase 1 Frequenz 2',
  /* 83 */ 'Einschaltbedingung Phase 2 Spannung',
  /* 84 */ 'Einschaltbedingung Phase 2 Frequenz',
  /* 85 */ 'Batteriesensor-Fehler',
  /* 86 */ 'Booster-Fehler',
  /* 87 */ 'Einschaltbedingung Phase 3 Spannung',
  /* 88 */ 'Einschaltbedingung Phase 3 Frequenz',
  /* 89 */ 'Netztrennung erkannt',
  /* 90 */ 'Spannungsspitze erkannt',
  /* 91 */ 'Spannungsmessung Phase 1 Abweichung',
  /* 92 */ 'Spannungsmessung Phase 2 Abweichung',
  /* 93 */ 'Spannungsmessung Phase 3 Abweichung',
  /* 94 */ 'Kalibrierungsfehler',
  /* 95 */ 'Netzphasenfehler',
  /* 96 */ 'Batteriespannung außerhalb Bereich',
  /* 97 */ 'PIC-Software Startfehler 1',
  /* 98 */ 'PIC-Software Startfehler 2',
  /* 99 */ 'Phasenlagefehler (nicht 120°)',
  /* 100 */ 'Batterie-Überspannung',
  /* 101 */ 'Drosselstrom instabil',
  /* 102 */ 'Netzspannungsmessung Unterschied 1',
  /* 103 */ 'Netzspannungsmessung Unterschied 2',
  /* 104 */ 'Netzspannungsmessung Unterschied 3',
  /* 105 */ 'Notabschaltsignal aktiv',
  /* 106 */ 'Batterie erschöpft',
  /* 107 */ 'CAN-Batteriekommunikation Timeout',
  /* 108 */ 'Timing-Problem',
  /* 109 */ 'Batterie-Kühlkörper Übertemperatur 1',
  /* 110 */ 'Batterie-Kühlkörper Übertemperatur 2',
  /* 111 */ 'Relaisbox-Fehler 1',
  /* 112 */ 'Relaisbox-Fehler 2',
  /* 113 */ 'Relaisbox-Fehler 3',
  /* 114 */ 'Interner Batteriefehler',
  /* 115 */ 'Parameteränderung erkannt',
  /* 116 */ 'Inselbildung fehlgeschlagen (3 Versuche)',
  /* 117 */ 'Phasen-zu-Phasen-Unterspannung',
  /* 118 */ 'System-Reset erkannt',
  /* 119 */ 'Update erkannt',
  /* 120 */ 'FRT-Überspannung',
  /* 121 */ 'FRT-Unterspannung',
  /* 122 */ 'IGBT Freilaufdiode defekt 1',
  /* 123 */ 'IGBT Freilaufdiode defekt 2',
  /* 124 */ 'IGBT Freilaufdiode defekt 3',
  /* 125 */ 'Einphasenbetrieb Aktivierungsfehler',
  /* 126 */ 'Insel erkannt',
  /* 127 */ 'Neutralfehler',
  /* 128 */ 'Batteriekalibrierung fehlgeschlagen',
  /* 129 */ 'Leistungsschalterrelais nicht bestätigt',
];

/**
 * Classifies a sensor state string.
 * @returns {'ok'|'fault'|'unavailable'}
 */
function classifyState(s) {
  if (!s || s === 'unavailable' || s === 'unknown') return 'unavailable';
  if (/^0+$/.test(s)) return 'ok';
  return 'fault';
}

/**
 * Decodes active fault bit positions from the concatenated binary string.
 *
 * The HA RCT Power integration builds the string as:
 *   "".join(f"{value:b}" for value in [oid0, oid1, oid2, oid3])
 * where each zero OID contributes exactly "0" (1 char, no leading zeros).
 *
 * Algorithm: walk left-to-right; a lone "0" at the current OID boundary
 * means that OID = 0. A "1" means this OID is non-zero — greedily consume
 * chars until the remaining chars can be explained by trailing zero-OIDs.
 *
 * @param {string} str - Raw fault binary string
 * @returns {number[]} Active bit indices (overall, 0-based)
 */
function decodeFaultBits(str) {
  if (!str || /^0+$/.test(str)) return [];

  const activeBits = [];
  let pos = 0;

  for (let oidIdx = 0; oidIdx < 4; oidIdx++) {
    if (pos >= str.length) break;

    if (str[pos] === '0') {
      // This OID = 0 (contributed a single "0" char)
      pos++;
      continue;
    }

    // This OID is non-zero. Figure out how many chars it occupies.
    // Remaining OIDs after this one are (3 - oidIdx). Each zero OID
    // contributes exactly 1 char. Count trailing "0" chars from the end
    // that can be attributed to remaining zero OIDs.
    const remainingOids = 3 - oidIdx;
    let trailingZeroOids = 0;
    let scanPos = str.length - 1;
    while (
      trailingZeroOids < remainingOids &&
      str[scanPos] === '0' &&
      scanPos > pos
    ) {
      trailingZeroOids++;
      scanPos--;
    }

    const oidEnd = str.length - trailingZeroOids;
    const oidBinary = str.slice(pos, oidEnd);

    // Parse up to 32 bits (OID is a 32-bit register)
    // Use BigInt to safely handle values > 2^31
    const oidValue = BigInt('0b' + oidBinary);
    for (let bit = 0; bit < 32; bit++) {
      if (oidValue & (1n << BigInt(bit))) {
        activeBits.push(oidIdx * 32 + bit);
      }
    }

    pos = oidEnd;
  }

  return activeBits;
}

/**
 * Returns human-readable fault label(s) for a fault state string.
 * @param {string} str
 * @returns {string}
 */
function getFaultLabel(str) {
  const bits = decodeFaultBits(str);
  if (bits.length === 0) return 'Unbekannter Fehler';
  return bits
    .map(b => FAULT_NAMES[b] || `Bit ${b}`)
    .join(', ');
}

/**
 * Formats a duration in ms as a human-readable string.
 */
function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

/**
 * Formats a Date for the time axis label.
 * Shows weekday + time for windows > 48h, otherwise just time.
 */
function formatAxisLabel(date, hoursToShow) {
  if (hoursToShow > 48) {
    return date.toLocaleDateString(undefined, { weekday: 'short' }) +
      ' ' + date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

/**
 * Formats a Date for fault list display.
 */
function formatDateTime(date) {
  return date.toLocaleDateString(undefined, {
    day: '2-digit', month: '2-digit', year: 'numeric'
  }) + ' ' + date.toLocaleTimeString(undefined, {
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
}

/**
 * Converts raw HA history entries into timeline segments.
 * @param {Array<{state: string, last_changed: string}>} stateHistory
 * @param {Date} windowStart
 * @param {Date} windowEnd
 * @returns {Array<{start: Date, end: Date, classification: string, state: string}>}
 */
function computeSegments(stateHistory, windowStart, windowEnd) {
  if (!stateHistory || stateHistory.length === 0) {
    return [{ start: windowStart, end: windowEnd, classification: 'unavailable', state: 'unavailable' }];
  }

  const segments = [];

  // If the first history entry is after windowStart, fill the gap
  const firstChanged = new Date(stateHistory[0].last_changed);
  if (firstChanged > windowStart) {
    segments.push({
      start: windowStart,
      end: firstChanged,
      classification: 'unavailable',
      state: 'unavailable',
    });
  }

  for (let i = 0; i < stateHistory.length; i++) {
    const segStart = new Date(stateHistory[i].last_changed);
    const segEnd = i + 1 < stateHistory.length
      ? new Date(stateHistory[i + 1].last_changed)
      : windowEnd;

    const clampedStart = segStart < windowStart ? windowStart : segStart;
    const clampedEnd = segEnd > windowEnd ? windowEnd : segEnd;

    if (clampedEnd <= clampedStart) continue;

    segments.push({
      start: clampedStart,
      end: clampedEnd,
      classification: classifyState(stateHistory[i].state),
      state: stateHistory[i].state,
    });
  }

  return segments;
}

/**
 * Extracts fault periods from segments, merging adjacent/overlapping same-state
 * segments of type 'fault'.
 */
function extractFaultPeriods(segments) {
  const faults = [];
  let current = null;

  for (const seg of segments) {
    if (seg.classification === 'fault') {
      if (current && seg.state === current.state) {
        current.end = seg.end;
      } else {
        if (current) faults.push(current);
        current = { start: seg.start, end: seg.end, state: seg.state };
      }
    } else {
      if (current) { faults.push(current); current = null; }
    }
  }
  if (current) faults.push(current);

  return faults.reverse(); // newest first
}

// ─── Card Element ────────────────────────────────────────────────────────────

class PowerStorageFaultCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._history = [];
    this._segments = [];
    this._faultPeriods = [];
    this._lastFetch = 0;
    this._fetchInterval = 300_000; // 5 minutes
    this._config = null;
    this._hass = null;
  }

  setConfig(config) {
    if (!config.entity) throw new Error('entity is required');
    this._config = {
      title: 'RCT Power Storage Fehler',
      hours_to_show: 168,
      power_entity: null,
      ...config,
    };
    if (this._hass) this._scheduleRender();
  }

  set hass(hass) {
    this._hass = hass;

    const now = Date.now();
    if (now - this._lastFetch > this._fetchInterval) {
      this._lastFetch = now;
      this._doFetch();
    } else {
      // Fast path: only update the badge without re-computing segments
      this._updateBadge();
    }
  }

  connectedCallback() {
    this._scheduleRender();
  }

  async _doFetch() {
    try {
      const history = await this._fetchHistory();
      this._history = history;
      this._recompute();
      this._render();
    } catch (e) {
      console.error('[power-storage-fault-card] History fetch failed:', e);
    }
  }

  async _fetchHistory() {
    const end = new Date();
    const start = new Date(end.getTime() - this._config.hours_to_show * 3_600_000);
    const url =
      `history/period/${start.toISOString()}` +
      `?filter_entity_id=${this._config.entity}` +
      `&end_time=${end.toISOString()}` +
      `&minimal_response=true&no_attributes=true`;

    const result = await this._hass.callApi('GET', url);
    return result?.[0] ?? [];
  }

  _recompute() {
    const end = new Date();
    const start = new Date(end.getTime() - this._config.hours_to_show * 3_600_000);
    this._windowStart = start;
    this._windowEnd = end;
    this._segments = computeSegments(this._history, start, end);
    this._faultPeriods = extractFaultPeriods(this._segments);
  }

  _scheduleRender() {
    if (!this._config || !this._hass) return;
    if (!this._windowStart) this._recompute();
    this._render();
  }

  _render() {
    if (!this._config || !this._hass) return;
    this.shadowRoot.innerHTML =
      `<style>${this._styles()}</style>${this._template()}`;
  }

  _updateBadge() {
    const badge = this.shadowRoot.querySelector('.badge');
    if (!badge) { this._render(); return; }
    const state = this._hass.states[this._config.entity];
    const cls = state ? classifyState(state.state) : 'unavailable';
    badge.className = `badge ${cls}`;
    badge.textContent = this._badgeText(cls);
  }

  _badgeText(cls) {
    return cls === 'ok' ? '● OK' : cls === 'fault' ? '⚠ FEHLER' : '○ Nicht verfügbar';
  }

  _template() {
    const state = this._hass?.states?.[this._config.entity];
    const cls = state ? classifyState(state.state) : 'unavailable';
    const faultCount = this._faultPeriods.length;

    return `
      <ha-card>
        <div class="card-content">
          <div class="header">
            <span class="title">${this._config.title}</span>
            <span class="badge ${cls}">${this._badgeText(cls)}</span>
          </div>

          <div class="section-label">Verlauf (${this._config.hours_to_show}h)</div>
          <div class="timeline-wrap">
            ${this._renderTimeline()}
          </div>
          <div class="time-axis">
            ${this._renderTimeAxis()}
          </div>

          <div class="section-label">
            Fehlerperioden
            ${faultCount > 0 ? `<span class="fault-count">${faultCount}</span>` : ''}
          </div>
          ${this._renderFaultList()}
        </div>
      </ha-card>
    `;
  }

  _renderTimeline() {
    if (!this._segments.length) {
      return `<svg viewBox="0 0 600 40" preserveAspectRatio="none" style="width:100%;height:40px;display:block">
        <rect x="0" y="0" width="600" height="40" fill="#9e9e9e" opacity="0.4"/>
      </svg>`;
    }

    const W = 600;
    const H = 40;
    const totalMs = this._windowEnd - this._windowStart;
    const MIN_W = 2; // minimum rect width in SVG units

    const rects = this._segments.map(seg => {
      const x = ((seg.start - this._windowStart) / totalMs) * W;
      const rawW = ((seg.end - seg.start) / totalMs) * W;
      const w = Math.max(rawW, MIN_W);
      const fill =
        seg.classification === 'ok' ? '#4caf50' :
        seg.classification === 'fault' ? '#f44336' : '#9e9e9e';
      const opacity = seg.classification === 'unavailable' ? '0.4' : '0.85';
      const label = seg.classification === 'fault'
        ? getFaultLabel(seg.state)
        : seg.classification === 'ok' ? 'OK' : 'Nicht verfügbar';
      const tooltip = `${label}\n${formatDateTime(seg.start)} – ${formatDateTime(seg.end)}`;
      return `<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${H}"
                    fill="${fill}" opacity="${opacity}" rx="1">
                <title>${tooltip}</title>
              </rect>`;
    }).join('');

    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"
                 style="width:100%;height:40px;display:block;border-radius:4px;overflow:hidden">
              ${rects}
            </svg>`;
  }

  _renderTimeAxis() {
    if (!this._windowStart) return '';
    const NUM_LABELS = 5;
    const totalMs = this._windowEnd - this._windowStart;
    const labels = [];
    for (let i = 0; i <= NUM_LABELS; i++) {
      const t = new Date(this._windowStart.getTime() + (i / NUM_LABELS) * totalMs);
      labels.push(`<span>${formatAxisLabel(t, this._config.hours_to_show)}</span>`);
    }
    return labels.join('');
  }

  _renderFaultList() {
    if (!this._faultPeriods.length) {
      return '<div class="no-faults">Keine Fehler im gewählten Zeitraum</div>';
    }

    return `<div class="fault-list">${this._faultPeriods.map(fp => {
      const duration = fp.end - fp.start;
      const label = getFaultLabel(fp.state);
      const bits = decodeFaultBits(fp.state);
      const bitInfo = bits.length > 0 ? ` (Bit ${bits.join(', ')})` : '';

      return `<div class="fault-item">
        <div class="fault-header">
          <span class="fault-dot">●</span>
          <span class="fault-time">${formatDateTime(fp.start)}</span>
          <span class="fault-duration">${formatDuration(duration)}</span>
        </div>
        <div class="fault-name">${label}<span class="fault-bit">${bitInfo}</span></div>
        <details class="fault-raw">
          <summary>Rohwert</summary>
          <code>${fp.state}</code>
        </details>
      </div>`;
    }).join('')}</div>`;
  }

  _styles() {
    return `
      :host { display: block; }
      ha-card { padding: 0; }
      .card-content { padding: 16px; }

      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
      }
      .title {
        font-size: 1.05em;
        font-weight: 500;
        color: var(--primary-text-color);
      }
      .badge {
        padding: 3px 10px;
        border-radius: 12px;
        font-size: 0.8em;
        font-weight: 600;
        white-space: nowrap;
      }
      .badge.ok {
        background: rgba(76, 175, 80, 0.15);
        color: #2e7d32;
      }
      .badge.fault {
        background: rgba(244, 67, 54, 0.15);
        color: #c62828;
      }
      .badge.unavailable {
        background: rgba(158, 158, 158, 0.15);
        color: var(--secondary-text-color);
      }

      .section-label {
        font-size: 0.78em;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--secondary-text-color);
        margin-bottom: 6px;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .fault-count {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: rgba(244, 67, 54, 0.15);
        color: #c62828;
        border-radius: 10px;
        min-width: 20px;
        height: 18px;
        padding: 0 5px;
        font-size: 0.9em;
        font-weight: 700;
      }

      .timeline-wrap {
        margin-bottom: 4px;
      }
      .time-axis {
        display: flex;
        justify-content: space-between;
        font-size: 0.68em;
        color: var(--secondary-text-color);
        margin-bottom: 16px;
      }

      .no-faults {
        font-size: 0.9em;
        color: var(--secondary-text-color);
        padding: 8px 0;
      }
      .fault-list {
        max-height: 300px;
        overflow-y: auto;
      }
      .fault-item {
        padding: 8px 0;
        border-bottom: 1px solid var(--divider-color, rgba(0,0,0,0.12));
      }
      .fault-item:last-child { border-bottom: none; }
      .fault-header {
        display: flex;
        align-items: center;
        gap: 6px;
        margin-bottom: 2px;
      }
      .fault-dot {
        color: #f44336;
        font-size: 0.7em;
        flex-shrink: 0;
      }
      .fault-time {
        font-size: 0.85em;
        color: var(--primary-text-color);
        flex: 1;
      }
      .fault-duration {
        font-size: 0.82em;
        color: var(--secondary-text-color);
        font-weight: 500;
        white-space: nowrap;
      }
      .fault-name {
        font-size: 0.88em;
        color: #c62828;
        font-weight: 500;
        padding-left: 14px;
      }
      .fault-bit {
        color: var(--secondary-text-color);
        font-weight: 400;
        font-size: 0.88em;
      }
      .fault-raw {
        padding-left: 14px;
        margin-top: 2px;
      }
      .fault-raw summary {
        font-size: 0.75em;
        color: var(--secondary-text-color);
        cursor: pointer;
        user-select: none;
      }
      .fault-raw code {
        font-family: monospace;
        font-size: 0.78em;
        color: var(--secondary-text-color);
        word-break: break-all;
      }
    `;
  }

  static getConfigElement() {
    return document.createElement('power-storage-fault-card-editor');
  }

  static getStubConfig() {
    return {
      type: 'custom:power-storage-fault-card',
      entity: 'sensor.rct_power_storage_faults',
      hours_to_show: 168,
      title: 'RCT Power Storage Fehler',
    };
  }
}

customElements.define('power-storage-fault-card', PowerStorageFaultCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'power-storage-fault-card',
  name: 'Power Storage Fault Card',
  description: 'Zeigt Fehlerperioden der RCT Power Batterie mit lesbaren Fehlerbeschreibungen an.',
  preview: true,
});
