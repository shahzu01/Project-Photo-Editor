# Project Photo Editor

Offline photo labelling for field inspections (drainage precon, ramp inspections, MH / UH, general photos).
Works in Safari on iPhone / iPad (iOS 15+) and in Safari, Chrome or Edge on a Mac or PC. Nothing is uploaded: photos and labels stay on the device.

**Open the app:** https://shahzu01.github.io/Project-Photo-Editor/ (after GitHub Pages is turned on, see below).
On iPhone: open the link in Safari, tap Share > Add to Home Screen. After the first visit it works with no signal.

## What it does
- **Labels by location and time.** Reads each photo's GPS and time (iPhone HEIC or JPG) and matches it to the nearest structure in the contract plan list (DS, ramps, MH / UH, signs, signals). If two structures are close, or the photo has no GPS, it asks you to pick. Several photos of one structure are numbered 1 of n automatically. Photos with no structure (general photos) get the station and offset worked out from GPS.
- **Edit.** Rotate, change the structure, pick the finding (colour banner), type the field notes. Changes go to all photos of that structure unless you tick "this photo only".
- **Batch update.** Download the Excel template (one row per photo), fill it in and load it back, or load any other Excel and pick which column is the structure number and which columns go to which label field. PDFs made by this app can be loaded back. You always see a preview before anything changes.
- **Export.** Full-resolution labelled JPGs (zip), keeping the phone's date, time and GPS; a photo report PDF; an Excel photo list.
- **Setup (all editable).** Inspection types, banner text, findings and colours, label fields (text, pick list, date, from plans), locations and side-of-road names, the structure list (load your own Excel for another contract), and a setup file to copy between devices.

## Tips
- On iPhone, add photos through the **Files** app (or AirDrop them to a computer). The Photos picker can strip the location.
- Photos are not copied into the app. If you come back later, add the same photo files again and they re-link to their saved labels.
- On iPhone, export in zips of about 10 photos (set on the Export card) to stay within memory.

## Turn on GitHub Pages
Repository > Settings > Pages > Build and deployment: Source "Deploy from a branch", Branch `main`, folder `/ (root)`, Save.

## Files
`index.html`, `app.js` - the app. `plan.json` - structure list and alignments from the D265818 plans. `vendor/` - offline copies of exifr, piexifjs, heic2any, SheetJS, JSZip, jsPDF and a strip JPEG encoder adapted from jpeg-js (BSD). `sw.js` - offline cache.
