# Optional AI Overview

A Firefox extension that stops Google from making **AI Overviews** unless you ask for one.

By default, your Google searches show normal web results with no AI summary. If you do want the AI Overview for a search, click the **Show AI Overview** button at the top of the results, and Google makes it for that search only.

## Why?

- **Fewer distractions.** You see links first, not an AI summary above them.
- **The AI isn't asked unless you want it.** Most "hide AI Overviews" tools let Google make the summary and then hide it on the page. This extension changes the search before it's sent, so Google never makes the AI Overview in the first place.
- **It's still there when you want it.** One click brings it back for the search you're on.

## How to use it

1. Search Google as you normally do, from the address bar or from google.com.
2. You get regular web results with no AI Overview. A small bar at the top says *"No AI Overview was requested for this search."*
3. If you want the AI Overview, click **Show AI Overview**. The page reloads as Google's normal results, with the AI Overview included.
4. Your next search goes back to having no AI Overview.

To turn the extension off for a while, click its icon in the Firefox toolbar and untick **Skip AI Overviews by default**.

## Installing

### Recommended: download a release

1. Go to the [Releases page](https://github.com/IsaacJCarnes/Optional-AI-Overview/releases/latest).
2. Under **Assets**, click the `.xpi` file.
3. Firefox asks whether to add the extension. Click **Add**.

Releases are signed by Mozilla, so they install permanently in regular Firefox and **update automatically** when a new version comes out.

### From source (for testing or development)

1. Download or clone this repository.
2. In Firefox, go to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and choose the `manifest.json` file in the `src` folder.

A temporary add-on is removed when Firefox restarts.

## How it works

Google has a "Web" results mode, set with the URL parameter `udm=14`. In that mode Google shows plain links and doesn't make an AI Overview.

- **`src/background.js`** watches for Google searches before they're sent. If a search is an ordinary one (not Images, News, Shopping, etc.), it adds `udm=14`.
- **`src/content.js`** adds the **Show AI Overview** bar to those results. Clicking it tells the background script to let the next request for that search in that tab go through unchanged, then reloads the page without `udm=14`.
- **`src/popup.html` / `src/popup.js`** is the on/off switch in the toolbar.

The extension collects no data and talks to no server besides Google.

## Things to know

- **Clicking Google's "All" tab** sends you back to the AI-free results. Use the **Show AI Overview** button instead.
- **Some extras are missing on AI-free results.** Google's "Web" mode also drops things like knowledge panels and "People also ask." The button brings these back along with the AI Overview.
- **Only certain Google domains are covered:** google.com and about 30 country sites (google.co.uk, google.ca, google.de, …). To add another, put it in the lists in `src/manifest.json`.
- **Google could change this.** If Google stops supporting `udm=14`, the extension stops working.

## Project files

```
README.md              This file
LICENSE                MIT license
updates.json           Tells installed copies where to find new versions
                       (must stay here: installed copies look for it at this path)
src/                   The extension itself (this is what gets zipped)
  manifest.json        Extension settings, permissions and the Google domains covered
  background.js        Rewrites searches to skip the AI Overview
  content.js           Adds the "Show AI Overview" button
  content.css          Styles for the button bar
  popup.html, popup.js Toolbar on/off switch
  icons/               Extension icons
scripts/
  build-release.bat    Double-click on Windows to zip src/ into releases/vX.Y.Z.zip
  build-release.ps1    The packaging script that build-release.bat runs
```

## License

[MIT](LICENSE)
