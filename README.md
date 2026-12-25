# Project Photo Editor

Offline photo labelling for field inspections (drainage precon, ramp inspections, MH / UH, general photos).
Works in Safari on iPhone / iPad (iOS 15+) and in Safari, Chrome or Edge on a Mac or PC. Nothing is uploaded: photos and labels stay on the device.

**Open the app:** https://shahzu01.github.io/Project-Photo-Editor/ (after GitHub Pages is turned on, see below).
On iPhone: open the link in Safari, tap Share > Add to Home Screen. After the first visit it works with no signal.

## What it does
- **Field screens.** Pick the inspection (Drainage, Ramps, MH / UH, Signs & signals, General) and the stage once; it stays until you change it. Tap the camera: the photo is matched by GPS to the nearest structure and a panel opens with the structure, its station / offset and plan work, big finding buttons and a note. Home lists photos by structure, with "To check", "Not saved" and "Still to photograph" lists.
- **Stages.** Drainage: Precon, Post-construction. Ramps: Precon, During construction, Completed, Final inspection. MH / UH and Signs & signals: Precon, Post-construction. Each stage has its own banner, findings and file names.
- **Pre-filled structures.** All 1,806 structures from the D265818 plans (DS, ramps, MH, UH / valves, signs, signals) with coordinates, station / offset, side, plan work, pay items, sheets and plan notes, plus the drainage field findings from the Loc 1 / Loc 2 field sheets, the change log and the 12/23 photos (and the new DS 2-38A).
- **Full edit (desk).** Rotate, change structure or stage, all label fields, structure information, save to phone.
- **Batch update (Setup).** Excel template or any Excel / app PDF, with a preview before changes.
- **Share.** Save labelled photos to the iPhone, zip, PDF report, Excel list, camera originals. Full resolution, phone date / time / GPS kept. Saved photos can be added back and edited again.
- **Setup (all editable).** Inspections, stages, banners, findings and colours, label fields, locations, the structure list, setup file.

## Tips
- On iPhone, add photos through the **Files** app (or AirDrop them to a computer). The Photos picker can strip the location.
- Photos are not copied into the app. If you come back later, add the same photo files again and they re-link to their saved labels.
- On iPhone, export in zips of about 10 photos (set on the Export card) to stay within memory.

## Turn on GitHub Pages
Repository > Settings > Pages > Build and deployment: Source "Deploy from a branch", Branch `main`, folder `/ (root)`, Save.

## Files
`index.html`, `app.js` - the app. `plan.json` - structure list and alignments from the D265818 plans. `vendor/` - offline copies of exifr, piexifjs, heic2any, SheetJS, JSZip, jsPDF and a strip JPEG encoder adapted from jpeg-js (BSD). `sw.js` - offline cache.
