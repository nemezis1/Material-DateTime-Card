# Material Datetime Card

Custom Lovelace card for Home Assistant with a Material-style date and time picker.

## Installation

### HACS (Custom repository)
1. Open HACS in Home Assistant.
2. Add this repository as a **Custom repository** with category **Dashboard**.
3. Install **Material Datetime Card** and reload/refresh your browser.

### Manual
1. Copy `material-datetime-card.js` to `/config/www/material-datetime-card.js`.
2. Go to **Settings → Dashboards → Resources** (or add to your Lovelace resources) and register:
   - URL: `/local/material-datetime-card.js`
   - Type: `JavaScript Module`

## Example configuration

```yaml
type: custom:material-datetime-card
entity: input_datetime.example
