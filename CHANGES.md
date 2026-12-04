Change log for REPOSITORY
=========================

Version 1.0.1
-------------

Patch release of the legacy (pre-ES6) JavaScript in the "scripts" folder. The TypeScript modules are unchanged apart from the year jump list in `CL-feeds-ui.ts`.

### DOI video player, scripts/CL-doi-media.js

+ Added a declarative mode. An element with a `data-doi-video` attribute (plus optional `data-doi-video-item`, `data-doi-video-width` and `data-doi-video-height`) is rendered as a player when the page has finished loading, so no inline script is needed and `<script defer>` works. `CL.doi_video_init()` renders elements added later.
+ `CL.doi_video_player()` now builds a native HTML5 `<video controls>` with DOM calls instead of assigning `innerHTML`; the video.js CDN scripts it tried to load via `innerHTML` never ran and are no longer referenced.
+ `CL.doi_video_player()` with no item number plays the first `video/*` entry rather than entry 0. An explicit item that is not a video, or a DOI with no video media, gives a readable message.
+ Error messages are inserted as text, never as HTML.
+ DOIs may be given as `doi:10.x/y` or `https://doi.org/10.x/y`.
+ A player retries once with a cache-busting query string when its media fails to load. CaltechDATA redirects file requests to signed storage links that expire in about a minute but marks the redirect cacheable for four hours, so browsers can end up holding a dead link.
+ Fixed the DOI media test to expect the current CaltechDATA (InvenioRDM) file URL.
+ Added `CL-doi-media_test.ts` (offline, `deno task CL-doi-media_test.ts`).

### Other legacy script changes

+ Issue #3: the search widget's generated code set `cl.BaseURL`, which nothing read. It now sets `cl.FeedsBaseURL`, the property the feeds functions use: the production feeds site normally, or the page's own origin in developer mode (e.g. a test bucket). `CL.httpPost` now uses `FeedsBaseURL` as well, so no script uses `BaseURL`.
+ Issue #6: the year jump list in `CL-feeds-ui.js` (and the `CL-feeds-ui.ts` port) appended its links with nothing between them, so a long publication history could not wrap and ran off the page. A space is now inserted between the links. Class names and markup are unchanged, so existing embed CSS keeps working. Turning the list into a `ul`/`li` for accessibility is left for later because it would need matching changes to the CSS the Builder Widget generates.
+ `CL-core.js`, `CL-feeds.js` and `CL-feeds-ui.js` were brought in line with the production copies on feeds.library.caltech.edu, and `scripts/CL.js` is again built from the parts (`make scripts/CL.js`, configuration in `scripts/CL-config.js`).

Version 1.0.0
-------------

This is a major reorginization of the code provide with CL-js. This project was rewritten in TypeScript and split into two modules, CL-core and CL-feeds. The old *-ui.js has be removed from this project.  There is a new project called [CL-web-components](https://software.library.caltech.edu/CL-web-components) which will be providing the user interface functionality previously supplied by CL-js.

The legacy JavaScript (pre-ES6) has been maintained in the "scripts" folder.

Version 0.2.1
-------------

+ Added missing "Show publisher" to Builder Widget

Version 0.2.0
-------------

+ Implemented Advisor lists
+ Title linking always uses resolver link
+ Show DOI will link itself if DOI avialable
+ Added Direct Link option for primary digital object in repository record


Version 0.1.2
-------------

+ Migrated CL-BuilderWidget.js to cl-js repository
+ Fixed bugs in http versus https reference in DOI media player

Version 0.1.1
-------------

+ Re-organized CL-core.js and CL-ui.js into CL-core.js, CL-ui.js, CL-feeds.js, CL-feeds-ui.js
+ Added CL-doi-media.js for embedding a media player for DOI hosted in CaltechDATA that have media metadata


Version 0.1.0
-------------

+ Forked CL-core.js, CL-ui.js, CL-BuilderWidget.js and CL-SearchWidget.js out from feeds.library.caltech.edu
+ Moved feeds.library.caltech.edu specific features out of CL-core.js and CL-ui.js into CL-feeds.js and CL-feeds-ui.js
+ Added new CL-ui.js to simplify form building in And/Or prototype
+ JavaScript API Changes for CL object
    + `CL.FeedsBaseURL` has been added for fetching feeds content in `CL-feeds.js`
    + `CL.get()` renamed `CL.httpGet()`
    + `CL.BaseURL` is a fallback prefix in  `CL.httpGet()`
