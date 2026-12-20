# Material Datetime Card

A clean, Material-inspired Lovelace card for Home Assistant to view and edit `input_datetime` entities with a touch-friendly calendar and clock dial picker.

<img width="390" height="140" alt="image" src="https://github.com/user-attachments/assets/7935ff14-86a9-4c06-b119-5ad04ae4b1e2" /> 
<br>
<img width="371" height="554" alt="image" src="https://github.com/user-attachments/assets/64fc8ca5-7342-4d3f-b1bc-deab7b7f9d15" /> 
<br>
<img width="373" height="532" alt="image" src="https://github.com/user-attachments/assets/6ceba520-fc35-4d30-b4ed-effe98a7a0d4" /> 

<!-- ![Card preview](docs/preview.png) -->

## Features

- **Material Design picker** – interactive calendar view and analog/digital clock dial for quick date and time selection.
- **Flexible card layout** – supports standard stacked layout as well as inline `label_left` mode.
- **Direct part editing** – tap date or time segments directly on the card or use the edit action button.
- **Theme-aware** – automatically adapts to your active Home Assistant theme variables (`--primary-color`, `--primary-text-color`, `--ha-dialog-surface-background`, etc.).
- **Visual editor support** – configurable directly from the Home Assistant dashboard UI.

## Installation

### HACS (Recommended)

1. Open **HACS** in Home Assistant.
2. Search for **Material Datetime Card**.
3. Click **Download** and confirm the installation.
4. Refresh your browser cache (`Ctrl+F5` / `Cmd+Shift+R`).

#### Manual Custom Repository (Fallback)

If the card is not yet visible in the default HACS catalog:

1. Open **HACS** in Home Assistant.
2. Click the three dots in the top right corner and select **Custom repositories**.
3. Add `https://github.com/nemezis1/Material-DateTime-Card` with category **Dashboard**.
4. Find **Material Datetime Card** in HACS and click **Download**.
5. Refresh your browser cache (`Ctrl+F5` / `Cmd+Shift+R`).

### Manual Installation

1. Download `material-datetime-card.js` from the [latest release](https://github.com/nemezis1/Material-DateTime-Card/releases).
2. Copy it to your Home Assistant `config/www/` directory.
3. Go to **Settings → Dashboards → Resources** (or add to `configuration.yaml` under `lovelace.resources`) and add:
   - **URL:** `/local/material-datetime-card.js`
   - **Resource type:** `JavaScript Module`
4. Refresh your browser.

## Configuration

### Options

| Name | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `type` | `string` | **Required** | `custom:material-datetime-card` |
| `entity` | `string` | **Required** | Entity ID from allowed domains (`CDT_DOMAINS`), e.g. `input_datetime.example`. |
| `name` | `string` | Entity friendly name | Custom label displayed on the card. |
| `icon` | `string` | Entity icon | Custom icon (e.g. `mdi:clock-outline`), using `entity` as icon context. |
| `show_date` | `boolean` | `true` | Shows or hides the date portion. |
| `show_time` | `boolean` | `true` | Shows or hides the time portion. |
| `show_name` | `boolean` | `true` | Shows or hides the entity/custom name label on the card. |
| `show_icon` | `boolean` | `true` | Shows or hides the icon on the card. |
| `boxed_inputs` | `boolean` | `true` | Renders value segments as bordered boxes instead of plain inline text. |
| `label_left` | `boolean` | `true` | Places the label on the left side inline with the value instead of stacking above it. |
| `date_style` | `string` | — | Date formatting style (`short`, `medium`, `long`). |
| `hour_format` | `string` | — | Clock display format (`auto`, `24`, `12`). |
| `minute_step` | `string` | — | Minute selector step interval (`1`, `5`, `10`, `15`, `30`). |
| `first_day_of_week` | `string` | — | First day of the calendar week (`auto`, `monday`, `sunday`, `saturday`). |
| `auto_advance` | `boolean` | `true` | Automatically advances to the next step/view after selecting a value. |
| `hour_to_minute` | `boolean` | `true` | Automatically switches the clock dial from hours to minutes after picking an hour. |


### Examples

#### Basic card
```yaml
type: custom:material-datetime-card
entity: input_datetime.morning_alarm
