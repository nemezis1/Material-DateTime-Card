/**
 * Material DateTime Card for Home Assistant
 * Shows date/time of a time, date, datetime or input_datetime entity compactly
 * and opens a mobile friendly (Material / Android style) picker popover.
 *
 * License: MIT
 */
const CDT_VERSION = "1.0.0";
const CDT_DOMAINS = ["time", "date", "datetime", "input_datetime"];

/* ------------------------------------------------------------------ */
/* i18n                                                                */
/* ------------------------------------------------------------------ */
const CDT_I18N = {
  pl: {
    date: "Data", time: "Godzina", cancel: "Anuluj", ok: "OK",
    today: "Dzisiaj", now: "Teraz", select_date: "Wybierz datę",
    select_time: "Wybierz godzinę", unavailable: "Niedostępne",
    not_set: "Nie ustawiono", edit: "Edytuj", prev: "Poprzedni miesiąc",
    next: "Następny miesiąc", keyboard: "Wprowadzanie z klawiatury", dial: "Tarcza zegara",
    hour: "Godzina", minute: "Minuta", choose_year: "Wybierz rok",
    error: "Nie udało się ustawić wartości", no_entity: "Wybierz encję",
    date_style_short: "06.10.2026",
    date_style_medium: "wt., 06.10.2026",
    date_style_long: "wtorek, 6 października 2026",
  },
  en: {
    date: "Date", time: "Time", cancel: "Cancel", ok: "OK",
    today: "Today", now: "Now", select_date: "Select date",
    select_time: "Select time", unavailable: "Unavailable",
    not_set: "Not set", edit: "Edit", prev: "Previous month",
    next: "Next month", keyboard: "Keyboard input", dial: "Clock dial",
    hour: "Hour", minute: "Minute", choose_year: "Choose year",
    error: "Could not set value", no_entity: "Please select an entity",
    date_style_short: "10/06/2026",
    date_style_medium: "Tue, Oct 6, 2026",
    date_style_long: "Tuesday, October 6, 2026",
  },
};

const CDT_EDITOR_LABELS = {
  pl: {
    entity: "Encja", name: "Nazwa", icon: "Ikona",
    show_date: "Pokaż i edytuj datę", show_time: "Pokaż i edytuj godzinę",
    show_name: "Pokaż nazwę", show_icon: "Pokaż ikonę",
    boxed_inputs: "Data i godzina w ramkach",
    label_left: "Etykieta po lewej",
    date_style: "Format daty", hour_format: "Format czasu",
    minute_step: "Krok minut", first_day_of_week: "Pierwszy dzień tygodnia",
    auto_advance: "Przejdź do godziny po wyborze daty",
    hour_to_minute: "Przejdź do minut po wyborze godziny",
    appearance: "Wygląd i wprowadzanie",
    date_style_short: "06.10.2026",
    date_style_medium: "wt., 06.10.2026",
    date_style_long: "wtorek, 6 października 2026",
    hour_format_auto: "Auto (Profil)",
    hour_format_24: "24 h",
    hour_format_12: "12 h (AM/PM)",
    first_day_auto: "Auto",
    first_day_monday: "Poniedziałek",
    first_day_sunday: "Niedziela",
    first_day_saturday: "Sobota",
  },
  en: {
    entity: "Entity", name: "Name", icon: "Icon",
    show_date: "Show & edit date", show_time: "Show & edit time",
    show_name: "Show name", show_icon: "Show icon",
    boxed_inputs: "Boxed date and time",
    label_left: "Label on left",
    date_style: "Date format", hour_format: "Time format",
    minute_step: "Minute step", first_day_of_week: "First day of week",
    auto_advance: "Switch to time after picking a date",
    hour_to_minute: "Switch to minutes after picking the hour",
    appearance: "Appearance & input",
    date_style_short: "10/06/2026",
    date_style_medium: "Tue, Oct 6, 2026",
    date_style_long: "Tuesday, October 6, 2026",
    hour_format_auto: "Auto (Profile)",
    hour_format_24: "24 h",
    hour_format_12: "12 h (AM/PM)",
    first_day_auto: "Auto",
    first_day_monday: "Monday",
    first_day_sunday: "Sunday",
    first_day_saturday: "Saturday",
  },
};
const cdtLang = (hass) =>
  (hass?.locale?.language || hass?.language || navigator.language || "en");

const cdtShortLang = (hass) => {
  const code = cdtLang(hass).toLowerCase().split(/[-_]/)[0];
  return CDT_EDITOR_LABELS[code] ? code : "en";
};

const cdtT = (hass, key) => {
  const lang = cdtShortLang(hass);
  return CDT_I18N?.[lang]?.[key] ?? CDT_I18N?.en?.[key] ?? key;
};

/* ------------------------------------------------------------------ */
/* Icons (inline MDI paths, no dependency on ha-icon in the popover)   */
/* ------------------------------------------------------------------ */
const CDT_ICONS = {
  left: "M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",
  right: "M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",
  down: "M7,10L12,15L17,10H7Z",
  up: "M7,15L12,10L17,15H7Z",
  keyboard:
    "M19,10H17V8H19M19,13H17V11H19M16,10H14V8H16M16,13H14V11H16M16,17H8V15H16M7,10H5V8H7M7,13H5V11H7M8,11H10V13H8M8,8H10V10H8M11,11H13V13H11M11,8H13V10H11M20,5H4C2.89,5 2,5.89 2,7V17A2,2 0 0,0 4,19H20A2,2 0 0,0 22,17V7C22,5.89 21.1,5 20,5Z",
  clock:
    "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",
  calendar:
    "M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1M17,12H12V17H17V12Z",
};
const cdtSvg = (name) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CDT_ICONS[name]}"/></svg>`;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
const pad = (n, l = 2) => String(n).padStart(l, "0");
const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate(); // m: 1..12
const utcDate = (y, m, d) => new Date(Date.UTC(y, m - 1, d, 12));
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function cdtDomain(entityId) {
  return (entityId || "").split(".")[0];
}

/** Which parts does an entity support? */
function cdtCaps(stateObj) {
  if (!stateObj) return { hasDate: true, hasTime: true };
  switch (cdtDomain(stateObj.entity_id)) {
    case "time": return { hasDate: false, hasTime: true };
    case "date": return { hasDate: true, hasTime: false };
    case "datetime": return { hasDate: true, hasTime: true };
    case "input_datetime":
      return { hasDate: !!stateObj.attributes?.has_date, hasTime: !!stateObj.attributes?.has_time };
    default: return { hasDate: true, hasTime: true };
  }
}

/** Date parts of a JS Date in the Home Assistant server time zone */
function cdtPartsInTz(date, tz) {
  let fmt;
  try {
    fmt = new Intl.DateTimeFormat("en-US", {
      timeZone: tz || undefined, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    });
  } catch (e) {
    fmt = new Intl.DateTimeFormat("en-US", {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
    });
  }
  const p = fmt.formatToParts(date);
  const g = (k) => parseInt(p.find((x) => x.type === k).value, 10);
  return { year: g("year"), month: g("month"), day: g("day"), hour: g("hour") % 24, minute: g("minute"), second: g("second") };
}

function cdtNow(hass) {
  return cdtPartsInTz(new Date(), hass?.config?.time_zone);
}

/** Parse the entity state into {year, month, day, hour, minute, second} (partial) */
function cdtParse(stateObj, hass) {
  if (!stateObj) return null;
  const s = stateObj.state;
  if (!s || ["unknown", "unavailable", "none", ""].includes(s)) return null;
  if (cdtDomain(stateObj.entity_id) === "datetime") {
    const dt = new Date(s);
    if (isNaN(dt.getTime())) return null;
    return cdtPartsInTz(dt, hass?.config?.time_zone);
  }
  const v = {};
  const dm = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (dm) Object.assign(v, { year: +dm[1], month: +dm[2], day: +dm[3] });
  const rest = dm ? s.slice(dm.index + dm[0].length) : s;
  const tm = rest.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (tm) Object.assign(v, { hour: +tm[1], minute: +tm[2], second: +(tm[3] || 0) });
  return Object.keys(v).length ? v : null;
}

async function cdtWrite(hass, entityId, v, caps) {
  const D = `${pad(v.year, 4)}-${pad(v.month)}-${pad(v.day)}`;
  const T = `${pad(v.hour)}:${pad(v.minute)}:${pad(v.second || 0)}`;
  switch (cdtDomain(entityId)) {
    case "time":
      return hass.callService("time", "set_value", { entity_id: entityId, time: T });
    case "date":
      return hass.callService("date", "set_value", { entity_id: entityId, date: D });
    case "datetime":
      return hass.callService("datetime", "set_value", { entity_id: entityId, datetime: `${D} ${T}` });
    case "input_datetime": {
      const data = { entity_id: entityId };
      if (caps.hasDate && caps.hasTime) data.datetime = `${D} ${T}`;
      else if (caps.hasDate) data.date = D;
      else data.time = T;
      return hass.callService("input_datetime", "set_datetime", data);
    }
    default:
      throw new Error(`Unsupported domain: ${entityId}`);
  }
}

function cdtUses12h(hass, cfgFormat) {
  if (cfgFormat === "12") return true;
  if (cfgFormat === "24") return false;
  const tf = hass?.locale?.time_format;
  if (tf === "12") return true;
  if (tf === "24") return false;
  const loc = tf === "system" ? undefined : cdtLang(hass);
  try {
    const hc = new Intl.DateTimeFormat(loc, { hour: "numeric" }).resolvedOptions().hourCycle;
    return hc === "h11" || hc === "h12";
  } catch (e) {
    return false;
  }
}

/** first day of week, JS convention 0 = Sunday */
function cdtFirstDay(hass, cfg) {
  const map = { sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6 };
  if (cfg && cfg !== "auto" && cfg in map) return map[cfg];
  const fw = hass?.locale?.first_weekday;
  if (fw && fw in map) return map[fw];
  try {
    const loc = new Intl.Locale(cdtLang(hass));
    const info = loc.getWeekInfo ? loc.getWeekInfo() : loc.weekInfo;
    if (info?.firstDay) return info.firstDay % 7;
  } catch (e) { /* ignore */ }
  return 1;
}

function cdtFormatTime(hass, v, hour12) {
  if (!hour12) return `${pad(v.hour)}:${pad(v.minute)}`;
  const h = v.hour % 12 === 0 ? 12 : v.hour % 12;
  return `${h}:${pad(v.minute)} ${v.hour < 12 ? "AM" : "PM"}`;
}

function cdtFormatDate(hass, v, style = "medium") {
  const opts = {
    short: { day: "2-digit", month: "2-digit", year: "numeric" },
    medium: { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" },
    long: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
  }[style] || { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" };
  return new Intl.DateTimeFormat(cdtLang(hass), { ...opts, timeZone: "UTC" }).format(utcDate(v.year, v.month, v.day));
}

/* ------------------------------------------------------------------ */
/* Picker popover                                                      */
/* ------------------------------------------------------------------ */
const CDT_DIAL = { C: 128, RO: 100, RI: 64, RS: 20 };

class MaterialDateTimePicker extends HTMLElement {
  static open(opts) {
    const el = document.createElement("material-datetime-picker");
    el._opts = opts;
    document.body.appendChild(el);
    return new Promise((resolve) => (el._resolve = resolve));
  }

  connectedCallback() {
    const o = this._opts;
    this.hass = o.hass;
    this.v = { ...o.value };
    this.hasDate = o.hasDate;
    this.hasTime = o.hasTime;
    this.hour12 = o.hour12;
    this.step = Math.max(1, parseInt(o.minuteStep, 10) || 1);
    this.firstDay = o.firstDay;
    this.autoAdvance = o.autoAdvance !== false;
    this.hourToMinute = o.hourToMinute !== false;
    this.view = o.initialView || (this.hasDate ? "date" : "time");
    this.dateMode = "calendar";
    this.timeMode = "dial";
    this.unit = "hour";
    this.viewY = this.v.year;
    this.viewM = this.v.month;
    this.loc = cdtLang(this.hass);
    this.t = (k) => cdtT(this.hass, k);

    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${MaterialDateTimePicker.styles}</style>
      <div class="scrim" part="scrim"></div>
      <div class="dialog" role="dialog" aria-modal="true"><div class="content"></div></div>`;
    this.$content = this.shadowRoot.querySelector(".content");

    this.shadowRoot.querySelector(".scrim").addEventListener("click", () => this._close(null));
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("pointerdown", (e) => this._onPointerDown(e));
    this.shadowRoot.addEventListener("input", (e) => this._onInput(e));
    this.shadowRoot.addEventListener("touchstart", (e) => this._onTouchStart(e), { passive: true });
    this.shadowRoot.addEventListener("touchend", (e) => this._onTouchEnd(e));
    this._onKey = (e) => {
      if (e.key === "Escape") this._close(null);
      if (e.key === "Enter" && this.view === "time" && this.timeMode === "input") this._ok();
    };
    document.addEventListener("keydown", this._onKey);
    this._render();
  }

  disconnectedCallback() {
    document.removeEventListener("keydown", this._onKey);
    this._stopDrag();
  }

  _close(result) {
    if (this._closing) return;
    this._closing = true;
    this.shadowRoot.querySelector(".dialog").classList.add("out");
    this.shadowRoot.querySelector(".scrim").classList.add("out");
    setTimeout(() => this.remove(), 140);
    this._resolve?.(result);
  }

  _ok() {
    if (this.view === "time" && this.timeMode === "input") this._readInputs();
    this._close({ ...this.v, second: 0 });
  }

  /* ---------------- rendering ---------------- */
  _render() {
    const both = this.hasDate && this.hasTime;
    let html = "";
    if (both) {
      const dateLbl = new Intl.DateTimeFormat(this.loc, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
        .format(utcDate(this.v.year, this.v.month, this.v.day));
      html += `<div class="tabs" role="tablist">
        <button class="tab ${this.view === "date" ? "on" : ""}" data-act="tab-date" role="tab">${cdtSvg("calendar")}<span>${esc(dateLbl)}</span></button>
        <button class="tab ${this.view === "time" ? "on" : ""}" data-act="tab-time" role="tab">${cdtSvg("clock")}<span>${esc(cdtFormatTime(this.hass, this.v, this.hour12))}</span></button>
      </div>`;
    }
    html += this.view === "date" ? this._renderDate() : this._renderTime();

    const nowLbl = this.view === "date" ? this.t("today") : this.t("now");
    const modeBtn = this.view === "time"
      ? `<button class="icon-btn" data-act="mode" title="${this.timeMode === "dial" ? this.t("keyboard") : this.t("dial")}">${cdtSvg(this.timeMode === "dial" ? "keyboard" : "clock")}</button>`
      : "";
    html += `<div class="footer">${modeBtn}
      <button class="txt" data-act="now">${nowLbl}</button>
      <span class="spacer"></span>
      <button class="txt" data-act="cancel">${this.t("cancel")}</button>
      <button class="txt strong" data-act="ok">${this.t("ok")}</button>
    </div>`;
    this.$content.innerHTML = html;

    if (this.view === "date" && this.dateMode === "years") {
      const box = this.shadowRoot.querySelector(".years");
      const sel = box?.querySelector(".yr.sel");
      if (box && sel) box.scrollTop = sel.offsetTop - box.clientHeight / 2 + sel.clientHeight / 2;
    }
  }

  _renderDate() {
    const v = this.v;
    const big = new Intl.DateTimeFormat(this.loc, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
      .format(utcDate(v.year, v.month, v.day));
    const monthLbl = new Intl.DateTimeFormat(this.loc, { month: "long", year: "numeric", timeZone: "UTC" })
      .format(utcDate(this.viewY, this.viewM, 1));
    let html = `<div class="hdr">
        <div class="hdr-label">${this.t("select_date")}</div>
        <div class="hdr-main">${esc(big)}</div>
      </div>
      <div class="cal-nav">
        <button class="ym" data-act="years" title="${this.t("choose_year")}">${esc(monthLbl)}${cdtSvg(this.dateMode === "years" ? "up" : "down")}</button>
        <span class="spacer"></span>
        ${this.dateMode === "calendar"
          ? `<button class="icon-btn" data-act="prev" title="${this.t("prev")}">${cdtSvg("left")}</button>
             <button class="icon-btn" data-act="next" title="${this.t("next")}">${cdtSvg("right")}</button>`
          : ""}
      </div>`;

    if (this.dateMode === "years") {
      let ys = "";
      for (let y = 1900; y <= 2100; y++)
        ys += `<button class="yr ${y === this.viewY ? "sel" : ""}" data-year="${y}">${y}</button>`;
      return html + `<div class="years">${ys}</div>`;
    }

    // weekday header
    const wdFmt = new Intl.DateTimeFormat(this.loc, { weekday: "short", timeZone: "UTC" });
    let wk = "";
    for (let i = 0; i < 7; i++) {
      const jsDay = (this.firstDay + i) % 7; // 0 = Sunday
      const d = utcDate(2023, 1, 1 + jsDay); // 2023-01-01 was a Sunday
      wk += `<span>${esc(wdFmt.format(d).replace(/\.$/, "").slice(0, 2))}</span>`;
    }
    // days
    const first = utcDate(this.viewY, this.viewM, 1).getUTCDay();
    const offset = (first - this.firstDay + 7) % 7;
    const dim = daysInMonth(this.viewY, this.viewM);
    const now = cdtNow(this.hass);
    let cells = "";
    for (let i = 0; i < 42; i++) {
      const d = i - offset + 1;
      if (d < 1 || d > dim) { cells += `<span class="day empty"></span>`; continue; }
      const sel = d === v.day && this.viewM === v.month && this.viewY === v.year;
      const today = d === now.day && this.viewM === now.month && this.viewY === now.year;
      cells += `<button class="day ${sel ? "sel" : ""} ${today ? "today" : ""}" data-day="${d}">${d}</button>`;
    }
    return html + `<div class="cal"><div class="wk">${wk}</div><div class="grid">${cells}</div></div>`;
  }

  _renderTime() {
    const v = this.v;
    const hDisp = this.hour12 ? (v.hour % 12 === 0 ? 12 : v.hour % 12) : pad(v.hour);
    const pm = v.hour >= 12;
    const ampm = this.hour12
      ? `<div class="ampm"><button class="${!pm ? "on" : ""}" data-act="am">AM</button><button class="${pm ? "on" : ""}" data-act="pm">PM</button></div>`
      : "";
    let html = `<div class="hdr"><div class="hdr-label">${this.t("select_time")}</div></div>`;

    if (this.timeMode === "input") {
      html += `<div class="time-row">
        <div class="time-inputs">
          <label><input id="in-h" inputmode="numeric" maxlength="2" autocomplete="off" value="${hDisp}"><span>${this.t("hour")}</span></label>
          <span class="colon">:</span>
          <label><input id="in-m" inputmode="numeric" maxlength="2" autocomplete="off" value="${pad(v.minute)}"><span>${this.t("minute")}</span></label>
        </div>${ampm}</div>`;
      return html;
    }

    html += `<div class="time-row">
        <div class="time-display">
          <button class="seg ${this.unit === "hour" ? "on" : ""}" data-act="unit-hour">${hDisp}</button>
          <span class="colon">:</span>
          <button class="seg ${this.unit === "minute" ? "on" : ""}" data-act="unit-minute">${pad(v.minute)}</button>
        </div>${ampm}
      </div>
      ${this._renderDial()}`;
    return html;
  }

  _dialGeometry(unit) {
    const { C, RO, RI, RS } = CDT_DIAL;
    const v = this.v;
    const pos = (deg, r) => {
      const a = (deg * Math.PI) / 180;
      return [C + r * Math.sin(a), C - r * Math.cos(a)];
    };
    const labels = [];
    let selDeg, selR, selText, offStep = false;

    if (unit === "hour") {
      if (this.hour12) {
        for (let i = 0; i < 12; i++)
          labels.push({ deg: i * 30, r: RO, text: String(i === 0 ? 12 : i), on: v.hour % 12 === i });
        selDeg = (v.hour % 12) * 30;
        selR = RO;
        selText = String(v.hour % 12 === 0 ? 12 : v.hour % 12);
      } else {
        for (let i = 0; i < 12; i++) {
          labels.push({ deg: i * 30, r: RO, text: i === 0 ? "00" : String(i), on: v.hour === i });
          labels.push({ deg: i * 30, r: RI, text: String(i + 12), on: v.hour === i + 12, inner: true });
        }
        selDeg = (v.hour % 12) * 30;
        selR = v.hour >= 12 ? RI : RO;
        selText = v.hour === 0 ? "00" : String(v.hour);
      }
    } else {
      for (let i = 0; i < 12; i++)
        labels.push({ deg: i * 30, r: RO, text: pad(i * 5), on: v.minute === i * 5 });
      selDeg = v.minute * 6;
      selR = RO;
      selText = pad(v.minute);
      offStep = v.minute % 5 !== 0;
    }

    const [sx, sy] = pos(selDeg, selR);
    const [hx, hy] = pos(selDeg, selR - RS);
    return { C, RS, pos, labels, selDeg, selR, selText, sx, sy, hx, hy, offStep };
  }

  _renderLabelsLayer(unit, active) {
    const { pos, labels } = this._dialGeometry(unit);
    let g = `<g class="dial-layer ${unit} ${active ? "active" : ""}">`;
    for (const l of labels) {
      const [x, y] = pos(l.deg, l.r);
      g += `<text class="lbl ${l.inner ? "inner" : ""} ${l.on ? "on" : ""}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${l.text}</text>`;
    }
    return g + `</g>`;
  }
  
  _setPointerPose(svg, deg, r, text, offStep) {
    const { C, RS } = CDT_DIAL;
    const a = (deg * Math.PI) / 180;
    const sx = C + r * Math.sin(a);
    const sy = C - r * Math.cos(a);
    const hx = C + (r - RS) * Math.sin(a);
    const hy = C - (r - RS) * Math.cos(a);

    const hand = svg.querySelector(".dial-pointer .hand");
    const sel = svg.querySelector(".dial-pointer .sel");
    const dot = svg.querySelector(".dial-pointer .dot");
    const lbl = svg.querySelector(".dial-pointer .sel-lbl");

    if (hand) {
      hand.setAttribute("x1", String(C));
      hand.setAttribute("y1", String(C));
      hand.setAttribute("x2", hx.toFixed(1));
      hand.setAttribute("y2", hy.toFixed(1));
    }
    if (sel) {
      sel.setAttribute("cx", sx.toFixed(1));
      sel.setAttribute("cy", sy.toFixed(1));
      sel.setAttribute("r", String(RS));
    }
    if (dot) {
      dot.style.display = "none";
    }
    if (lbl) {
      if (text !== undefined) lbl.textContent = text;
      lbl.setAttribute("x", sx.toFixed(1));
      lbl.setAttribute("y", sy.toFixed(1));
      lbl.removeAttribute("transform");
    }
  }
  
  _renderLayer(unit, active) {
    const { C, RS, pos, labels, selText, sx, sy, hx, hy, offStep } = this._dialGeometry(unit);
    let g = `<g class="dial-layer ${unit} ${active ? "active" : ""}">`;
    for (const l of labels) {
      const [x, y] = pos(l.deg, l.r);
      g += `<text class="lbl ${l.inner ? "inner" : ""} ${l.on ? "on" : ""}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${l.text}</text>`;
    }
    g += `<g class="dial-pointer">
      <line class="hand" x1="${C}" y1="${C}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}"/>
      <circle class="sel" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${RS}"/>`;
    if (offStep) g += `<circle class="dot" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3"/>`;
    g += `<text class="sel-lbl" data-sx="${sx.toFixed(1)}" data-sy="${sy.toFixed(1)}" x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${selText}</text>`;
    return g + `</g></g>`;
  }

  _renderDial() {
    const { C, RS, selDeg, selR, selText, sx, sy, hx, hy } = this._dialGeometry(this.unit);
    this._dialState = { deg: selDeg, r: selR };
    const isHour = this.unit === "hour";
    return `<svg class="dial" viewBox="0 0 256 256" role="slider" aria-label="${isHour ? this.t("hour") : this.t("minute")}">
      <circle class="face" cx="${C}" cy="${C}" r="124"/>
      ${this._renderLabelsLayer("hour", isHour)}
      ${this._renderLabelsLayer("minute", !isHour)}
      <g class="dial-pointer">
        <line class="hand" x1="${C}" y1="${C}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}"/>
        <circle class="sel" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${RS}"/>
        <text class="sel-lbl" x="${sx.toFixed(1)}" y="${sy.toFixed(1)}" text-anchor="middle" dominant-baseline="central">${selText}</text>
      </g>
      <circle class="hub" cx="${C}" cy="${C}" r="4"/>
    </svg>`;
  }

  _animatePointer(ptr, offsetDeg, duration = 220) {
    const { C } = CDT_DIAL;
    if (!ptr) return;
    if (this._pointerRaf) cancelAnimationFrame(this._pointerRaf);

    const lbl = ptr.querySelector(".sel-lbl");
    const sx = lbl ? parseFloat(lbl.dataset.sx) : C;
    const sy = lbl ? parseFloat(lbl.dataset.sy) : C;
    const start = performance.now();

    const applyAngle = (deg) => {
      ptr.setAttribute("transform", `translate(${C}, ${C}) rotate(${deg.toFixed(2)}) translate(${-C}, ${-C})`);
      if (lbl) lbl.setAttribute("transform", `translate(${sx}, ${sy}) rotate(${(-deg).toFixed(2)}) translate(${-sx}, ${-sy})`);
    };

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const cur = offsetDeg * (1 - ease);
      if (t < 1) {
        applyAngle(cur);
        this._pointerRaf = requestAnimationFrame(step);
      } else {
        ptr.removeAttribute("transform");
        if (lbl) lbl.removeAttribute("transform");
      }
    };

    applyAngle(offsetDeg);
    this._pointerRaf = requestAnimationFrame(step);
  }

  _syncDialUnit() {
    const svg = this.shadowRoot?.querySelector("svg.dial");
    if (!svg) return false;
    const isHour = this.unit === "hour";
    const target = this._dialGeometry(this.unit);

    svg.setAttribute("aria-label", isHour ? this.t("hour") : this.t("minute"));

    const hLayer = svg.querySelector(".dial-layer.hour");
    const mLayer = svg.querySelector(".dial-layer.minute");
    if (hLayer) hLayer.classList.toggle("active", isHour);
    if (mLayer) mLayer.classList.toggle("active", !isHour);

    this.shadowRoot?.querySelectorAll(".seg").forEach((btn) => {
      const act = btn.dataset?.act;
      if (act === "unit-hour") btn.classList.toggle("on", isHour);
      if (act === "unit-minute") btn.classList.toggle("on", !isHour);
    });

    if (this._pointerRaf) cancelAnimationFrame(this._pointerRaf);

    const prev = this._dialState || { deg: target.selDeg, r: target.selR };
    const fromDeg = ((prev.deg % 360) + 360) % 360;
    const toDeg = ((target.selDeg % 360) + 360) % 360;
    let delta = toDeg - fromDeg;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    const fromR = prev.r;
    const toR = target.selR;
    const duration = 500;
    const start = performance.now();

    const lbl = svg.querySelector(".dial-pointer .sel-lbl");
    if (lbl) lbl.textContent = target.selText;

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const curDeg = fromDeg + delta * ease;
      const curR = fromR + (toR - fromR) * ease;
      this._setPointerPose(svg, curDeg, curR, undefined, target.offStep);
      if (t < 1) {
        this._pointerRaf = requestAnimationFrame(step);
      } else {
        this._dialState = { deg: toDeg, r: toR };
        this._setPointerPose(svg, toDeg, toR, target.selText, target.offStep);
      }
    };

    this._pointerRaf = requestAnimationFrame(step);
    return true;
  }
  /* ---------------- interaction ---------------- */
  _onClick(e) {
    const btn = e.composedPath().find((n) => n instanceof Element && (n.dataset?.act || n.dataset?.day || n.dataset?.year));
    if (!btn) return;
    const { act, day, year } = btn.dataset;
    if (day) {
      this.v.year = this.viewY; this.v.month = this.viewM; this.v.day = +day;
      if (this.hasTime && this.autoAdvance) { this.view = "time"; this.unit = "hour"; }
      return this._render();
    }
    if (year) {
      this.viewY = +year; this.dateMode = "calendar";
      return this._render();
    }
    switch (act) {
      case "tab-date": this._readInputsIfNeeded(); this.view = "date"; this.dateMode = "calendar"; this.viewY = this.v.year; this.viewM = this.v.month; break;
      case "tab-time": this.view = "time"; this.unit = "hour"; break;
      case "years": this.dateMode = this.dateMode === "years" ? "calendar" : "years"; break;
      case "prev": this._shiftMonth(-1); break;
      case "next": this._shiftMonth(1); break;
      case "unit-hour":
        this.unit = "hour";
        this.shadowRoot.querySelector('[data-act="unit-hour"]')?.classList.toggle("on", true);
        this.shadowRoot.querySelector('[data-act="unit-minute"]')?.classList.toggle("on", false);
        if (!this._syncDialUnit()) this._render();
        return;
      case "unit-minute":
        this.unit = "minute";
        this.shadowRoot.querySelector('[data-act="unit-hour"]')?.classList.toggle("on", false);
        this.shadowRoot.querySelector('[data-act="unit-minute"]')?.classList.toggle("on", true);
        if (!this._syncDialUnit()) this._render();
        return;
      case "am": this._readInputsIfNeeded(); if (this.v.hour >= 12) this.v.hour -= 12; break;
      case "pm": this._readInputsIfNeeded(); if (this.v.hour < 12) this.v.hour += 12; break;
      case "mode": this._readInputsIfNeeded(); this.timeMode = this.timeMode === "dial" ? "input" : "dial"; break;
      case "now": {
        const n = cdtNow(this.hass);
        if (this.view === "date") {
          Object.assign(this.v, { year: n.year, month: n.month, day: n.day });
          this.viewY = this.v.year; this.viewM = this.v.month; this.dateMode = "calendar";
          if (this.hasTime && this.autoAdvance) { this.view = "time"; this.unit = "hour"; }
        } else {
          Object.assign(this.v, { hour: n.hour, minute: n.minute });
          this.viewY = this.v.year; this.viewM = this.v.month; this.dateMode = "calendar";
        }
        break;
      }
      case "cancel": return this._close(null);
      case "ok": return this._ok();
      default: return;
    }
    this._render();
    if (act === "mode" && this.timeMode === "input") {
      const inp = this.shadowRoot.getElementById("in-h");
      inp?.focus(); inp?.select();
    }
  }

  _shiftMonth(delta) {
    let m = this.viewM + delta, y = this.viewY;
    if (m < 1) { m = 12; y--; }
    if (m > 12) { m = 1; y++; }
    this.viewM = m; this.viewY = y;
  }

  _onTouchStart(e) {
    if (!e.composedPath().some((n) => n.classList?.contains("cal"))) return;
    this._touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }

  _onTouchEnd(e) {
    if (!this._touch) return;
    const dx = e.changedTouches[0].clientX - this._touch.x;
    const dy = e.changedTouches[0].clientY - this._touch.y;
    this._touch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      e.preventDefault();
      this._shiftMonth(dx < 0 ? 1 : -1);
      this._render();
    }
  }

  /* --- clock dial dragging --- */
  _onPointerDown(e) {
    if (!e.composedPath().some((n) => n.classList?.contains("dial"))) return;
    e.preventDefault();
    this._dragging = true;
    this._applyDial(e);
    this._move = (ev) => this._dragging && this._applyDial(ev);
    this._up = (ev) => {
      if (!this._dragging) return;
      this._applyDial(ev);
      this._stopDrag();
      if (this.unit === "hour" && this.hourToMinute) {
        this.unit = "minute";
        if (!this._syncDialUnit()) this._render();
      }
    };
    window.addEventListener("pointermove", this._move);
    window.addEventListener("pointerup", this._up);
    window.addEventListener("pointercancel", this._up);
  }

  _stopDrag() {
    this._dragging = false;
    if (this._move) window.removeEventListener("pointermove", this._move);
    if (this._up) {
      window.removeEventListener("pointerup", this._up);
      window.removeEventListener("pointercancel", this._up);
    }
  }

  _applyDial(ev) {
    const svg = this.shadowRoot.querySelector("svg.dial");
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const x = ((ev.clientX - r.left) / r.width) * 256 - CDT_DIAL.C;
    const y = ((ev.clientY - r.top) / r.height) * 256 - CDT_DIAL.C;
    let a = (Math.atan2(x, -y) * 180) / Math.PI;
    if (a < 0) a += 360;
    const dist = Math.hypot(x, y);
    const before = `${this.v.hour}:${this.v.minute}`;
    if (this.unit === "hour") {
      const idx = Math.round(a / 30) % 12;
      if (this.hour12) this.v.hour = idx + (this.v.hour >= 12 ? 12 : 0);
      else this.v.hour = dist < (CDT_DIAL.RO + CDT_DIAL.RI) / 2 ? idx + 12 : idx;
    } else {
      let m = Math.round(a / 6) % 60;
      m = (Math.round(m / this.step) * this.step) % 60;
      this.v.minute = m;
    }
    if (before !== `${this.v.hour}:${this.v.minute}`) {
      this._render();
    }
  }

  /* --- keyboard input mode --- */
  _onInput(e) {
    const t = e.composedPath()[0];
    if (!(t instanceof HTMLInputElement)) return;
    t.value = t.value.replace(/\D/g, "").slice(0, 2);
    if (t.id === "in-h" && t.value.length === 2) {
      const m = this.shadowRoot.getElementById("in-m");
      m?.focus(); m?.select();
    }
  }

  _readInputsIfNeeded() {
    if (this.view === "time" && this.timeMode === "input") this._readInputs();
  }

  _readInputs() {
    const h = parseInt(this.shadowRoot.getElementById("in-h")?.value, 10);
    const m = parseInt(this.shadowRoot.getElementById("in-m")?.value, 10);
    if (!isNaN(h)) {
      if (this.hour12) {
        const hh = Math.min(12, Math.max(1, h)) % 12;
        this.v.hour = hh + (this.v.hour >= 12 ? 12 : 0);
      } else this.v.hour = Math.min(23, Math.max(0, h));
    }
    if (!isNaN(m)) this.v.minute = Math.min(59, Math.max(0, m));
  }

  static get styles() {
    return `
:host {
  position: fixed; inset: 0; z-index: 10000;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, Roboto, system-ui, -apple-system, sans-serif));
  --cdt-primary: var(--primary-color, #03a9f4);
  --cdt-on-primary: var(--text-primary-color, #fff);
  --cdt-surface: var(--ha-dialog-surface-background, var(--mdc-theme-surface, var(--card-background-color, #fff)));
  --cdt-text: var(--primary-text-color, #212121);
  --cdt-text2: var(--secondary-text-color, #727272);
  --cdt-divider: var(--divider-color, rgba(127,127,127,.3));
  --cdt-container: color-mix(in srgb, var(--cdt-primary) 18%, transparent);
  --cdt-face: color-mix(in srgb, var(--cdt-text) 8%, transparent);
  --cdt-hover: color-mix(in srgb, var(--cdt-text) 8%, transparent);
  -webkit-tap-highlight-color: transparent;
}
* { box-sizing: border-box; }
button { font: inherit; color: inherit; border: 0; background: transparent; cursor: pointer; padding: 0; }
svg { display: block; }
.scrim { position: absolute; inset: 0; background: rgba(0,0,0,.45); animation: fade .15s ease-out; }
.dialog {
  position: relative; width: min(360px, calc(100vw - 24px)); max-height: calc(100dvh - 24px); overflow: auto;
  background: var(--cdt-surface); color: var(--cdt-text); border-radius: 28px;
  box-shadow: 0 12px 40px rgba(0,0,0,.35); padding: 20px 20px 10px;
  animation: pop .2s cubic-bezier(.2,0,0,1); user-select: none; -webkit-user-select: none; touch-action: manipulation;
}
.dialog.out { animation: popout .14s ease-in forwards; }
.scrim.out { animation: fadeout .14s ease-in forwards; }
@keyframes fade { from { opacity: 0 } }
@keyframes fadeout { to { opacity: 0 } }
@keyframes pop { from { opacity: 0; transform: scale(.92) } }
@keyframes popout { to { opacity: 0; transform: scale(.95) } }

.tabs { display: flex; border: 1px solid var(--cdt-divider); border-radius: 20px; overflow: hidden; margin-bottom: 14px; }
.tab { flex: 1; min-width: 0; height: 40px; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: 14px; font-weight: 500; white-space: nowrap; }
.tab + .tab { border-left: 1px solid var(--cdt-divider); }
.tab svg { width: 18px; height: 18px; fill: currentColor; flex: none; }
.tab span { overflow: hidden; text-overflow: ellipsis; }
.tab.on { background: var(--cdt-container); color: var(--cdt-primary); }

.hdr-label { font-size: 12px; font-weight: 500; letter-spacing: .4px; color: var(--cdt-text2); }
.hdr-main { font-size: 30px; line-height: 40px; margin: 6px 0 8px; }

.cal-nav { display: flex; align-items: center; height: 44px; margin: 0 -8px; }
.ym { display: flex; align-items: center; gap: 2px; padding: 8px 6px 8px 10px; border-radius: 20px; font-size: 14px; font-weight: 500; color: var(--cdt-text2); }
.ym svg, .icon-btn svg { width: 22px; height: 22px; fill: currentColor; }
.icon-btn { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; color: var(--cdt-text2); flex: none; }
.spacer { flex: 1; }

.wk, .grid { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; }
.wk span { font-size: 12px; color: var(--cdt-text2); height: 36px; line-height: 36px; }
.grid { grid-auto-rows: 44px; align-items: center; }
.day { width: 40px; height: 40px; justify-self: center; border-radius: 50%; font-size: 14px; font-variant-numeric: tabular-nums; }
.day.empty { visibility: hidden; }
.day.today { box-shadow: inset 0 0 0 1px var(--cdt-primary); color: var(--cdt-primary); }
.day.sel { background: var(--cdt-primary); color: var(--cdt-on-primary); box-shadow: none; }
.years { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px 8px; height: 300px; overflow-y: auto; align-content: start; padding: 4px 0; overscroll-behavior: contain; }
.yr { height: 36px; border-radius: 18px; font-size: 15px; }
.yr.sel { background: var(--cdt-primary); color: var(--cdt-on-primary); }

.time-row { display: flex; align-items: center; justify-content: center; gap: 10px; margin: 14px 0 18px; }
.time-display, .time-inputs { display: flex; align-items: center; gap: 4px; }
.time-inputs { align-items: flex-start; }
.seg { width: clamp(72px, 24vw, 96px); height: 80px; border-radius: 12px; font-size: 52px; line-height: 1; background: var(--cdt-face); font-variant-numeric: tabular-nums; }
.seg.on { background: var(--cdt-container); color: var(--cdt-primary); }
.colon { font-size: 52px; line-height: 72px; width: 18px; text-align: center; }
.time-inputs label { display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--cdt-text2); }
.time-inputs input {
  width: clamp(72px, 24vw, 96px); height: 72px; border-radius: 12px; border: 2px solid transparent; outline: none;
  background: var(--cdt-face); color: var(--cdt-text); font: inherit; font-size: 44px; text-align: center; font-variant-numeric: tabular-nums;
  user-select: text; -webkit-user-select: text;
}
.time-inputs input:focus { border-color: var(--cdt-primary); background: var(--cdt-container); }
.ampm { display: flex; flex-direction: column; border: 1px solid var(--cdt-divider); border-radius: 10px; overflow: hidden; }
.ampm button { width: 48px; height: 38px; font-size: 14px; font-weight: 500; color: var(--cdt-text2); }
.ampm button + button { border-top: 1px solid var(--cdt-divider); }
.ampm button.on { background: var(--cdt-container); color: var(--cdt-primary); }

.dial { width: min(256px, 100%); margin: 0 auto 6px; touch-action: none; cursor: pointer; }
.face { fill: var(--cdt-face); }
.hand { stroke: var(--cdt-primary); stroke-width: 2; }
.hub, .sel { fill: var(--cdt-primary); }
.dot { fill: var(--cdt-on-primary); }
.lbl { fill: var(--cdt-text); font-size: 16px; pointer-events: none; font-family: inherit; }
.lbl.inner { font-size: 13px; fill: var(--cdt-text2); }
.lbl.on { fill: var(--cdt-on-primary); }

.dial-layer {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 500ms ease, visibility 500ms ease;
}
.dial-layer.active {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
}

.dial-pointer {
  transition: transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}

.footer { display: flex; align-items: center; gap: 2px; margin: 6px -8px 0; }
.txt { height: 40px; padding: 0 12px; border-radius: 20px; color: var(--cdt-primary); font-size: 14px; font-weight: 500; }
.txt.strong { font-weight: 700; }

.sel-lbl {
  fill: var(--cdt-on-primary, #fff);
  font-size: 14px;
  font-weight: 600;
  pointer-events: none;
  font-family: inherit;
}

@media (hover: hover) {
  .txt:hover, .icon-btn:hover, .ym:hover, .day:not(.sel):not(.empty):hover, .yr:not(.sel):hover, .tab:not(.on):hover { background: var(--cdt-hover); }
}
@media (max-height: 560px) {
  .dial { width: min(200px, 100%); }
  .hdr-main { font-size: 24px; line-height: 30px; }
}
`;
  }
}
if (!customElements.get("material-datetime-picker")) customElements.define("material-datetime-picker", MaterialDateTimePicker);

/* ------------------------------------------------------------------ */
/* Card                                                                */
/* ------------------------------------------------------------------ */
class MaterialDateTimeCard extends HTMLElement {
static getConfigForm() {
    const labels = CDT_EDITOR_LABELS[cdtShortLang(cdtLang())] || CDT_EDITOR_LABELS.en;

    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: CDT_DOMAINS } } },
        {
          type: "grid", name: "", schema: [
            { name: "name", selector: { text: {} } },
            { name: "icon", selector: { icon: {} }, context: { icon_entity: "entity" } },
          ],
        },
        {
          type: "grid", name: "", schema: [
            { name: "show_date", default: true, selector: { boolean: {} } },
            { name: "show_time", default: true, selector: { boolean: {} } },
          ],
        },
        {
          type: "expandable", name: "appearance", icon: "mdi:tune", flatten: true, schema: [
            {
              type: "grid", name: "", schema: [
                { name: "show_name", default: true, selector: { boolean: {} } },
                { name: "show_icon", default: true, selector: { boolean: {} } },
              ],
            },
            { name: "boxed_inputs", default: true, selector: { boolean: {} } },
            { name: "label_left", default: true, selector: { boolean: {} } },
            {
              name: "date_style",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "short", label: labels.date_style_short },
                    { value: "medium", label: labels.date_style_medium },
                    { value: "long", label: labels.date_style_long },
                  ],
                },
              },
            },
            {
              name: "hour_format",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "auto", label: labels.hour_format_auto },
                    { value: "24", label: labels.hour_format_24 },
                    { value: "12", label: labels.hour_format_12 },
                  ],
                },
              },
            },
            {
              name: "minute_step",
              selector: {
                select: { mode: "dropdown", options: ["1", "5", "10", "15", "30"].map((v) => ({ value: v, label: v })) },
              },
            },
            {
              name: "first_day_of_week",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "auto", label: labels.first_day_auto },
                    { value: "monday", label: labels.first_day_monday },
                    { value: "sunday", label: labels.first_day_sunday },
                    { value: "saturday", label: labels.first_day_saturday },
                  ],
                },
              },
            },
            { name: "auto_advance", default: true, selector: { boolean: {} } },
            { name: "hour_to_minute", default: true, selector: { boolean: {} } },
          ],
        },
      ],
      computeLabel: (s, hass) => {
        const l = CDT_EDITOR_LABELS[cdtShortLang(hass)] || CDT_EDITOR_LABELS.en;
        return l[s.name] ?? s.name;
      },
      assertConfig: (config) => {
        if (config.entity && !CDT_DOMAINS.includes(cdtDomain(config.entity)))
          throw new Error(`Unsupported entity domain: ${config.entity}`);
      },
    };
  }

static getStubConfig(hass) {
    const ent = Object.keys(hass?.states || {}).find((e) => CDT_DOMAINS.includes(cdtDomain(e)));
    return {
      entity: ent || "",
      show_date: true,
      show_time: true,
      show_name: true,
      show_icon: true,
      boxed_inputs: false,
      label_left: false,
      auto_advance: false,
      hour_to_minute: false,
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    if (config.entity && !CDT_DOMAINS.includes(cdtDomain(config.entity)))
      throw new Error(`Entity must be one of: ${CDT_DOMAINS.join(", ")}`);
    this._config = {
      show_date: true,
      show_time: true,
      show_name: true,
      show_icon: true,
      date_style: "medium",
      hour_format: "auto",
      minute_step: "1",
      first_day_of_week: "auto",
      auto_advance: true,
      hour_to_minute: true,
      boxed_inputs: true,
      label_left: true,
      ...config,
    };
    this._lastState = undefined;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const so = this._config?.entity ? hass.states[this._config.entity] : undefined;
    if (so !== this._lastState || !this._built) {
      this._lastState = so;
      this._render();
    } else if (this._iconEl) {
      this._iconEl.hass = hass;
    }
  }

  getCardSize() { return 1; }
  getGridOptions() { return { columns: 6, rows: 1, min_columns: 3, min_rows: 1 }; }
  getLayoutOptions() { return { grid_columns: 2, grid_rows: 1 }; }

  /** effective edit flags, limited by what the entity supports */
  _flags(so) {
    const caps = cdtCaps(so);
    let d = caps.hasDate && this._config.show_date !== false;
    let t = caps.hasTime && this._config.show_time !== false;
    if (!d && !t) { d = caps.hasDate; t = caps.hasTime; }
    return { caps, d, t };
  }

  _render() {
    if (!this._config || !this._hass) return;
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    }
    const hass = this._hass;
    const cfg = this._config;
    const so = cfg.entity ? hass.states[cfg.entity] : undefined;
    const t = (k) => cdtT(hass, k);
    const boxed = Boolean(cfg.boxed_inputs);
    const partCls = boxed ? "part boxed" : "part";
    const sepHtml = boxed ? `<span class="sep-box"></span>` : `<span class="sep"> · </span>`;

    let valueHtml, unavailable = false;
    if (!cfg.entity) valueHtml = esc(t("no_entity"));
    else if (!so || so.state === "unavailable") { valueHtml = esc(t("unavailable")); unavailable = true; }
    else {
      const v = cdtParse(so, hass);
      const { d, t: tm } = this._flags(so);
      if (!v) valueHtml = esc(t("not_set"));
      else {
        const parts = [];
        if (d && v.year != null) {
          parts.push(`<span class="${partCls}" data-act="open-date">${esc(cdtFormatDate(hass, v, cfg.date_style))}</span>`);
        }
        if (tm && v.hour != null) {
          parts.push(`<span class="${partCls}" data-act="open-time">${esc(cdtFormatTime(hass, v, cdtUses12h(hass, cfg.hour_format)))}</span>`);
        }
        valueHtml = parts.join(sepHtml) || esc(t("not_set"));
      }
    }
    const name = cfg.name || so?.attributes?.friendly_name || cfg.entity || "";
    const { d: fd, t: ft } = so ? this._flags(so) : { d: true, t: true };
    const btnIcon = fd ? "calendar" : "clock";

    this.shadowRoot.innerHTML = `<style>${MaterialDateTimeCard.styles}</style>
      <ha-card class="${unavailable ? "unavailable" : ""}">
        ${this._renderRow(cfg, name, valueHtml)}
      </ha-card>`;

    this._iconEl = null;
    const iconBox = this.shadowRoot.querySelector(".icon");
    if (iconBox) {
      const ic = document.createElement("ha-state-icon");
      ic.hass = hass;
      if (so) ic.stateObj = so;
      ic.icon = cfg.icon || (!so ? (ft && !fd ? "mdi:clock-outline" : "mdi:calendar-clock") : undefined);
      iconBox.appendChild(ic);
      this._iconEl = ic;
    }
    this._built = true;
  }

  _renderRow(cfg, name, valueHtml) {
    const labelLeft = Boolean(cfg.label_left);
    const nameHtml = cfg.show_name !== false ? `<div class="name" data-act="more-info">${esc(name)}</div>` : "";
    const iconHtml = cfg.show_icon !== false ? `<div class="icon" data-act="more-info"></div>` : "";

    if (labelLeft) {
      return `<div class="row row-label-left">
        ${iconHtml}
        ${nameHtml}
        <div class="value ${cfg.show_name === false ? "solo" : ""}">${valueHtml}</div>
      </div>`;
    }

    return `<div class="row">
      ${iconHtml}
      <div class="info">
        ${nameHtml}
        <div class="value ${cfg.show_name === false ? "solo" : ""}">${valueHtml}</div>
      </div>
    </div>`;
  }

  _onClick(e) {
    const el = e.composedPath().find((n) => n instanceof Element && n.dataset?.act);
    if (!el) return;
    const act = el.dataset.act;
    if (act === "more-info") {
      if (!this._config.entity) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: this._config.entity }, bubbles: true, composed: true }));
    } else if (act === "open-date") {
      this._openPicker("date");
    } else if (act === "open-time") {
      this._openPicker("time");
    } else if (act === "open") {
      this._openPicker();
    }
  }

  async _openPicker(initialView) {
    const hass = this._hass, cfg = this._config;
    const so = hass.states[cfg.entity];
    if (!so) return;
    const { caps, d, t } = this._flags(so);
    const resolvedView = initialView === "time" && t ? "time" : (initialView === "date" && d ? "date" : undefined);
    const now = cdtNow(hass);
    const cur = cdtParse(so, hass) || {};
    const value = {
      year: cur.year ?? now.year, month: cur.month ?? now.month, day: cur.day ?? now.day,
      hour: cur.hour ?? now.hour, minute: cur.minute ?? now.minute, second: cur.second ?? 0,
    };
    const res = await MaterialDateTimePicker.open({
      hass, value, hasDate: d, hasTime: t,
      initialView: resolvedView,
      hour12: cdtUses12h(hass, cfg.hour_format),
      minuteStep: cfg.minute_step,
      firstDay: cdtFirstDay(hass, cfg.first_day_of_week),
      autoAdvance: cfg.auto_advance, hourToMinute: cfg.hour_to_minute,
    });
    if (!res) return;
    if (!t) { res.hour = value.hour; res.minute = value.minute; res.second = value.second; }
    if (!d) { res.year = value.year; res.month = value.month; res.day = value.day; }
    try {
      await cdtWrite(hass, cfg.entity, res, caps);
    } catch (err) {
      console.error("material-datetime-card:", err);
      this.dispatchEvent(new CustomEvent("hass-notification", {
        detail: { message: `${cdtT(hass, "error")}: ${err?.message || err}` }, bubbles: true, composed: true,
      }));
    }
  }

static get styles() {
    return `
:host { display: block; height: 100%; }
ha-card {
  height: 100%;
  padding: 8px 8px 8px 8px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

:host-context(hui-entities-card) ha-card,
:host-context(hui-card-element) ha-card {
  background: transparent !important;
  border: none !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  padding: 0 !important;
  --ha-card-background: transparent;
  --ha-card-border-width: 0px;
  --ha-card-border-color: transparent;
  --ha-card-box-shadow: none;
}

ha-card.unavailable .value { color: var(--secondary-text-color); font-weight: 400; }
.row { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 40px; }

.icon {
  width: 36px; height: 36px; border-radius: 50%; flex: none; display: grid; place-items: center; cursor: pointer;
  background: color-mix(in srgb, var(--state-icon-color, var(--primary-color)) 15%, transparent);
  color: var(--state-icon-color, var(--primary-color)); --mdc-icon-size: 24px;
}

.info { flex: 1; min-width: 0; }
.name { font-size: 12px; line-height: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; cursor: pointer; }
.value { font-size: 15px; line-height: 20px; font-weight: 600; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-variant-numeric: tabular-nums; }
.value.solo { font-size: 16px; }
.value .part { cursor: pointer; border-radius: 4px; padding: 1px 2px; margin: 0 -2px; transition: background .15s ease; }
.value .part:hover { background: rgba(255, 255, 255, 0.08); }
.value .sep { opacity: .65; user-select: none; }
.value:has(.boxed) { display: flex; align-items: center; gap: 8px; margin-top: 4px; }
.value .part.boxed {
  background: var(--secondary-background-color, rgba(255, 255, 255, 0.06));
  border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.14));
  border-radius: 8px;
  padding: 4px 10px;
  margin: 0;
  line-height: 1.2;
}
.value .part.boxed:hover { background: rgba(255, 255, 255, 0.12); }
.value .sep-box { display: none; }

.edit {
  flex: none; width: 40px; height: 40px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center;
  background: var(--primary-color); color: var(--text-primary-color, #fff); -webkit-tap-highlight-color: transparent;
  transition: transform .1s ease, opacity .2s;
}
.edit:active { transform: scale(.92); }
.edit:disabled { opacity: .35; cursor: default; }
.edit svg { width: 20px; height: 20px; fill: currentColor; }

.row .icon,
.row.row-label-left .icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin: 0;
  padding: 0;
  flex: none;
  border: none;
  border-radius: 0;
  background: transparent;
  color: var(--state-icon-color, var(--primary-color));
  --mdc-icon-size: 24px;
}

.row .icon ha-icon,
.row .icon ha-state-icon,
.row .icon svg {
  width: 24px;
  height: 24px;
}

.row:not(.row-label-left) .info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.row:not(.row-label-left) .name {
  text-align: left;
}

.row:not(.row-label-left) .value {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  margin-top: 0;
}

.row.row-label-left {
  display: flex;
  align-items: center;
  width: 100%;
}

.row.row-label-left .name {
  flex: 0 1 110px;
  max-width: 110px;
  min-width: 0;
  align-self: center;
  text-align: left;
  white-space: normal;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.25;
}

.row.row-label-left .value {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  align-items: stretch;
  justify-content: flex-end;
  gap: 6px;
  margin-top: 0;
  max-height: 100%;
  overflow: visible;
}

.row.row-label-left .part.boxed {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  min-height: calc(1em * 1.3);
  padding: 0.45em 8px;
  max-height: 100%;
  box-sizing: border-box;
  white-space: nowrap;
}

:host-context(hui-entities-card) .row,
:host-context(hui-entities-card) .row.row-label-left {
  gap: 0;
}

:host-context(hui-entities-card) .row.row-label-left .name {
  flex: 1 1 auto;
  max-width: none;
  min-width: 0;
  font-size: clamp(12px, 1.1vw, 16px);
  line-height: 1.25;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:host-context(hui-entities-card) .row.row-label-left .value {
  flex: 0 0 auto;
}
`;
  }
}
if (!customElements.get("material-datetime-card")) customElements.define("material-datetime-card", MaterialDateTimeCard);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "material-datetime-card")) {
  window.customCards.push({
    type: "material-datetime-card",
    name: "Material DateTime Card",
    description: "Material DateTime Card custom copy.",
    preview: true,
    documentationURL: "https://github.com/Raptor05/material-datetime-card",
  });
}
console.info(`%c Material-DateTime-Card %c v${CDT_VERSION} `, "background:#03a9f4;color:#fff;font-weight:700", "background:#444;color:#fff");
