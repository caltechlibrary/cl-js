/**
 * CL-doi-media_test.ts exercises scripts/CL-doi-media.js (legacy, pre-ES6
 * style browser code) under Deno using a minimal fake DOM and a canned
 * DataCite response. No network access is needed.
 */
import { assert, assertEquals, assertStringIncludes } from "@std/assert";

// deno-lint-ignore-file no-explicit-any

class FakeEl {
  children: FakeEl[] = [];
  attrs: Record<string, string> = {};
  dataset: Record<string, string> = {};
  [key: string]: any;
  _text = "";
  listeners: Record<string, Array<() => void>> = {};
  loaded = 0;
  constructor(public tagName: string) {}
  addEventListener(ev: string, fn: () => void) {
    (this.listeners[ev] = this.listeners[ev] || []).push(fn);
  }
  fire(ev: string) {
    (this.listeners[ev] || []).forEach((f) => f());
  }
  load() {
    this.loaded++;
  }
  appendChild(c: FakeEl) {
    this.children.push(c);
    return c;
  }
  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
  }
  set innerHTML(_v: string) {
    throw new Error("innerHTML must not be assigned");
  }
  get textContent() {
    return this._text;
  }
  set textContent(v: string) {
    this.children = [];
    this._text = String(v);
  }
  find(tag: string): FakeEl | undefined {
    for (const c of this.children) {
      if (c.tagName === tag) return c;
      const d = c.find(tag);
      if (d) return d;
    }
    return undefined;
  }
}

type Media = { url: string; mediaType: string };

function dataCite(items: Media[]) {
  return {
    data: items.map((m) => ({
      id: "x",
      type: "media",
      attributes: { url: m.url, mediaType: m.mediaType },
    })),
  };
}

function load(
  readyState: string,
  nodes: FakeEl[],
  media: Media[],
  httpError = "",
) {
  const requested: string[] = [];
  const listeners: Record<string, Array<() => void>> = {};
  const doc: any = {
    readyState,
    addEventListener(ev: string, fn: () => void) {
      (listeners[ev] = listeners[ev] || []).push(fn);
    },
    createElement: (tag: string) => new FakeEl(tag),
    querySelectorAll(sel: string) {
      assertStringIncludes(sel, "data-doi-video");
      return nodes;
    },
  };
  const win: any = {
    CL: {
      httpGet(url: string, _t: string, cb: (d: unknown, e: string) => void) {
        requested.push(url);
        cb(dataCite(media), httpError);
      },
    },
  };
  const src = Deno.readTextFileSync("scripts/CL-doi-media.js");
  new Function("document", "window", src)(doc, win);
  return { doc, win, requested, listeners };
}

const mp4: Media = { url: "https://example.org/a b.mp4", mediaType: "video/mp4" };
const pdf: Media = { url: "https://example.org/a.pdf", mediaType: "application/pdf" };

Deno.test("doi_media strips a doi.org prefix before asking DataCite", () => {
  const { win, requested } = load("complete", [], [mp4]);
  win.CL.doi_media("https://doi.org/10.22002/D1.1099", 0, () => {});
  assertEquals(requested, ["https://api.datacite.org/dois/10.22002/D1.1099/media"]);
});

Deno.test("doi_video_player builds a native video element with DOM calls", () => {
  const { win } = load("complete", [], [mp4]);
  const div = new FakeEl("div");
  win.CL.doi_video_player(div, "10.22002/D1.1099", 0, 800, 600);
  const v = div.find("video");
  assert(v, "expected a <video> element");
  assertEquals(v.controls, true);
  assertEquals(v.width, 800);
  assertEquals(v.height, 600);
  const s = v.find("source");
  assert(s, "expected a <source> element");
  assertEquals(s.src, mp4.url);
  assertEquals(s.type, "video/mp4");
});

Deno.test("doi_video_player shows an error as text, never as HTML", () => {
  const { win } = load("complete", [], [], "boom");
  const div = new FakeEl("div");
  const evil = "<img src=x onerror=alert(1)>";
  win.CL.doi_video_player(div, evil, 0);
  assertStringIncludes(div.textContent, evil);
  assertStringIncludes(div.textContent, "boom");
});

Deno.test("doi_video_player without item picks the first video, not item 0", () => {
  const { win } = load("complete", [], [pdf, mp4]);
  const div = new FakeEl("div");
  win.CL.doi_video_player(div, "10.22002/D1.1099");
  assertEquals(div.find("source")?.src, mp4.url);
});

Deno.test("doi_video_player explains a record with no video media", () => {
  const { win } = load("complete", [], [pdf]);
  const div = new FakeEl("div");
  win.CL.doi_video_player(div, "10.22002/D1.1099");
  assertEquals(div.find("video"), undefined);
  assertStringIncludes(div.textContent, "10.22002/D1.1099");
  assertStringIncludes(div.textContent.toLowerCase(), "no video");
});

Deno.test("doi_video_player refuses an explicit item that is not a video", () => {
  const { win } = load("complete", [], [pdf, mp4]);
  const div = new FakeEl("div");
  win.CL.doi_video_player(div, "10.22002/D1.1099", 0);
  assertEquals(div.find("video"), undefined);
  assertStringIncludes(div.textContent, "application/pdf");
});

Deno.test("doi_video_init renders data-doi-video elements with options", () => {
  const div = new FakeEl("div");
  div.dataset.doiVideo = "10.22002/D1.1099";
  div.dataset.doiVideoItem = "1";
  div.dataset.doiVideoWidth = "320";
  div.dataset.doiVideoHeight = "200";
  const { win } = load("complete", [div], [pdf, mp4]);
  // load() ran auto-init already (readyState complete); it must have rendered.
  const v = div.find("video");
  assert(v, "auto-init should have rendered the video");
  assertEquals(v.width, 320);
  assertEquals(v.height, 200);
  assertEquals(typeof win.CL.doi_video_init, "function");
});

Deno.test("doi_video_init is idempotent", () => {
  const div = new FakeEl("div");
  div.dataset.doiVideo = "10.22002/D1.1099";
  const { win, requested } = load("complete", [div], [mp4]);
  const before = requested.length;
  win.CL.doi_video_init();
  win.CL.doi_video_init();
  assertEquals(requested.length, before);
});

Deno.test("auto-init waits for DOMContentLoaded while the page is loading", () => {
  const div = new FakeEl("div");
  div.dataset.doiVideo = "10.22002/D1.1099";
  const { requested, listeners } = load("loading", [div], [mp4]);
  assertEquals(requested.length, 0, "must not render before DOMContentLoaded");
  assertEquals((listeners["DOMContentLoaded"] || []).length, 1);
  listeners["DOMContentLoaded"][0]();
  assert(div.find("video"), "should render once DOMContentLoaded fires");
});

Deno.test("auto-init runs immediately when the page already loaded", () => {
  const div = new FakeEl("div");
  div.dataset.doiVideo = "10.22002/D1.1099";
  load("interactive", [div], [mp4]);
  assert(div.find("video"));
});

Deno.test("a failed source is retried once with a cache-busting parameter", () => {
  const { win } = load("complete", [], [mp4]);
  const div = new FakeEl("div");
  win.CL.doi_video_player(div, "10.22002/D1.1099", 0);
  const v = div.find("video")!;
  const s = v.find("source")!;
  s.fire("error");
  assert(
    s.src.startsWith(mp4.url + "?cl-retry="),
    "expected cache buster, got " + s.src,
  );
  assertEquals(v.loaded, 1, "video.load() must be called to reload the source");
  assert(div.find("video"), "player stays in place after the first failure");
});

Deno.test("the cache buster joins an existing query string with &", () => {
  const withQuery: Media = { url: "https://example.org/a.mp4?x=1", mediaType: "video/mp4" };
  const { win } = load("complete", [], [withQuery]);
  const div = new FakeEl("div");
  win.CL.doi_video_player(div, "10.22002/D1.1099", 0);
  const s = div.find("video")!.find("source")!;
  s.fire("error");
  assert(s.src.startsWith(withQuery.url + "&cl-retry="), "got " + s.src);
});

Deno.test("a second failure gives up with a readable message", () => {
  const { win } = load("complete", [], [mp4]);
  const div = new FakeEl("div");
  win.CL.doi_video_player(div, "10.22002/D1.1099", 0);
  const v = div.find("video")!;
  const s = v.find("source")!;
  s.fire("error");
  const retried = s.src;
  s.fire("error");
  assertEquals(s.src, retried, "must not retry a second time");
  assertEquals(v.loaded, 1);
  assertEquals(div.find("video"), undefined);
  assertStringIncludes(div.textContent, "10.22002/D1.1099");
  assertStringIncludes(div.textContent, "could not be loaded");
});
