# Family Dashboard

## Overview
This project is a **personal finance dashboard** that ingests real-time purchase alerts from Fidelity and Chase (and can be extended to other financial institutions).  
The purpose is to **automatically track family spending** by processing purchase authorization emails and recording them into a Google Sheets–backed budget tracker.  

Intent is to host this locally. 
Note that a config.js is used under src/scripts/config.js, which is not checked in. Define your sheet variables there. 

![Quick demo](/resources/images/diagrams/dashboard.gif)

Key goals:
- Eliminate manual expense entry
- Provide a single view of family spending
- Enable flexible charting and insights on top of Google Sheets data

---

## Build
1. Install [Node.js](https://nodejs.org/) (v18+ recommended).
2. Clone this repository to your local machine.
3. Run `npm install` if dependencies are introduced.
4. Place your `index.html`, `script.js`, `style.css`, and supporting directories (`images/`, `sounds/`) in the project root.

## Deploy
1. Start the server with:
   ```bash
   node server.js
   ```
2. Open a browser and navigate to `http://localhost:3000`.

## Architecture

!["Family dashboard architecture diagram"](/resources/images/diagrams/budget_flow.png)

- **Bank Alerts**: Fidelity and Chase send email alerts when purchases are authorized.
- **Email Filter**: Emails from the financial institutions are tagged with a `bank-alert` tag. 
- **Google Apps Script (`family_budget_tracker.gs`)**: Processes these alert emails and extracts merchant, amount, and date using regex rules. It deletes the `bank-alert` tag and applies a `bank-processed` tag. 
- **Google Sheet (`budget_tracker`)**: Acts as the central "database" where transactions are appended as a new row. 
- **Dashboard**: Reads data from the sheet and provides a local visualization layer along with multimedia support for photos, videos, sounds to improve the user experience. 

## References
- Node.js: https://nodejs.org/
- Express.js: https://expressjs.com/
- Google Apps Script: https://developers.google.com/apps-script
- GmailApp (Apps Script): https://developers.google.com/apps-script/reference/gmail/gmail-app
- SpreadsheetApp (Apps Script): https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app
