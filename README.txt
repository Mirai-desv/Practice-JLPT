Practice-JLPT - Question Report UI Fix

Copy these two files into the root of your project, preserving folder structure:
- app.js
- src/backend/question-report.css

Allow overwrite when prompted. No data/ files or database files are changed.

Fix:
- Renamed the question header wrapper from .progress to .question-toolbar to avoid collision with the existing 7px progress bar styles.
- Increased the report button to a readable 34px minimum height and 13px text on desktop (32px / 12px on small screens).
- Kept the report control aligned to the right of the question counter.
