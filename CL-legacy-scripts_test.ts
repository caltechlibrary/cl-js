/**
 * CL-legacy-scripts_test.ts holds source level guards for the legacy
 * (pre-ES6) browser scripts in scripts/. They cannot run without a real
 * browser, so these tests read the source text.
 */
import { assert, assertEquals } from "@std/assert";

const LEGACY = [
  "CL-core.js",
  "CL-feeds.js",
  "CL-feeds-ui.js",
  "CL-ui.js",
  "CL-doi-media.js",
  "CL-BuilderWidget.js",
  "CL-SearchWidget.js",
  "CL-feeds-lunr.js",
];

// Issue #3: CL.BaseURL was never the knob. Content is located with
// CL.FeedsBaseURL, so no script may read or write a bare .BaseURL property.
Deno.test("no legacy script uses the dead .BaseURL property (issue #3)", () => {
  const offenders: string[] = [];
  for (const name of LEGACY) {
    const lines = Deno.readTextFileSync(`scripts/${name}`).split("\n");
    lines.forEach((line, i) => {
      if (/\.BaseURL\b/.test(line)) offenders.push(`${name}:${i + 1}: ${line.trim()}`);
    });
  }
  assertEquals(offenders, []);
});

Deno.test("the search widget's generated code sets FeedsBaseURL in both modes (issue #3)", () => {
  const src = Deno.readTextFileSync("scripts/CL-SearchWidget.js");
  // developer mode: stay on the page's own origin (e.g. an S3 test bucket)
  assert(
    src.includes("cl.FeedsBaseURL = window.location.origin;"),
    "developer mode must point FeedsBaseURL at the page origin",
  );
  // production mode: the production feeds site
  assert(
    src.includes('cl.FeedsBaseURL = \\"https://feeds.library.caltech.edu\\";'),
    "production mode must point FeedsBaseURL at feeds.library.caltech.edu",
  );
});
