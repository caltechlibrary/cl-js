# DOI Video player

The DOI assigned via CaltechDATA repository can include media elements
such as videos. The [CL.js](../) JavaScript library makes it easy to 
embed those videos in your own website.

## Example embedded media player 

DOI: [10.22002/D1.1281](https://doi.org/10.22002/D1.1281 "link to DOI content")
Video is the first video in the media list.

<div data-doi-video="10.22002/D1.1281"></div>

## Example HTML

Mark the element where the player should appear with `data-doi-video`.
No JavaScript of your own is needed. The player is created once the page has
finished loading, so it works with `<script defer>` too.

```html
    <script defer src="https://feeds.library.caltech.edu/scripts/CL.js"></script>

    <div data-doi-video="10.22002/D1.1281"></div>
```

The DOI can also be written as `doi:10.22002/D1.1281` or as
`https://doi.org/10.22002/D1.1281`. These optional attributes are available.

`data-doi-video-item`
: Which entry in the DOI's media list to play. The default is the first video.

`data-doi-video-width`
: Player width in pixels, default 640.

`data-doi-video-height`
: Player height in pixels, default 480.

If you add `data-doi-video` elements to the page after it has loaded call
`CL.doi_video_init()` and they will be rendered too. An element is only ever
rendered once.

## Example JavaScript

The older function call still works. Because it needs `CL` to exist, call it
after the page has loaded. If your `CL.js` tag uses `defer` or `async`, wrap
the call like this.

```html
    <script defer src="https://feeds.library.caltech.edu/scripts/CL.js"></script>

    <div id="video-demo"></div>
    <script>
    document.addEventListener('DOMContentLoaded', function () {
        /* Embed our video with element, doi and item number */
        CL.doi_video_player(document.getElementById("video-demo"), '10.22002/D1.1281', 0);
    });
    </script>
```

## Troubleshooting

- **"CL is not defined"** means the page called `CL.doi_video_player()` before
  `CL.js` had run, typically an inline script ahead of a `defer` script tag.
  Use the declarative form above, or wrap the call in `DOMContentLoaded`.
- **"Could not render ... no video media found"** means the DOI's media list in
  DataCite has no `video/*` entry.
- CaltechDATA serves files through short lived links. If a browser has an old
  link cached the player retries once with a fresh one before giving up.

<!-- START: Demo of DOI video player -->

<script defer src="../scripts/CL-core.js"></script>
<script defer src="../scripts/CL-ui.js"></script>
<script defer src="../scripts/CL-doi-media.js"></script>

<!--   END: Demo of DOI video player -->
