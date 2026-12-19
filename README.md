# love_letter-designs

Monthly love letter templates you can type on, then download as PDF or PNG, or print.

## Use it

Open `index.html` in a browser (Chrome/Edge recommended). Needs internet for the fonts and export libraries.

- Pick a template, then choose the paper size: **A4**, **Short (8.5×11)** or **Long (8.5×13)**
- Click anywhere on the letter to type. Your text is saved automatically in the browser
- **Download PDF / PNG** saves the letter. Gray hints never show in downloads
- Want to handwrite it? Click **Clear my text**, then download or print the blank template

## Add a new month

1. Create `js/months/<month>.js` (copy `december.js`) and call `LoveLetters.register('<month>', {...})`
2. Create `css/<month>.css` for that month's template styles
3. Add both files to `index.html`

The month tab turns on automatically once it's registered.
