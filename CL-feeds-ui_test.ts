/**
 * CL-feeds-ui_test.ts exercises the legacy scripts/CL-feeds-ui.js renderer
 * (CL.viewer) under Deno with a minimal fake DOM.
 */
import { assert, assertEquals } from "@std/assert";

// deno-lint-ignore-file no-explicit-any

class FakeEl {
  children: any[] = [];
  attrs: Record<string, string> = {};
  classes = new Set<string>();
  classList = {
    add: (c: string) => this.classes.add(c),
    addClass: (c: string) => this.classes.add(c),
  };
  _html = "";
  constructor(public tagName: string) {}
  appendChild(c: any) {
    this.children.push(c);
    return c;
  }
  append(...nodes: any[]) {
    nodes.forEach((n) => this.children.push(n));
  }
  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
  }
  set innerHTML(v: string) {
    this.children = [];
    this._html = String(v);
  }
  get innerHTML() {
    return this._html;
  }
}

function loadUI() {
  const doc: any = {
    readyState: "complete",
    createElement: (tag: string) => new FakeEl(tag),
    createTextNode: (s: string) => ({ text: s }),
    querySelector: () => new FakeEl("body"),
    querySelectorAll: () => [],
    addEventListener() {},
  };
  const win: any = { location: { href: "http://localhost/" } };
  for (const f of ["CL-core.js", "CL-ui.js", "CL-feeds-ui.js"]) {
    const src = Deno.readTextFileSync(`scripts/${f}`);
    new Function("document", "window", src)(doc, win);
  }
  return win;
}

function record(year: number, n: number) {
  return {
    collection: "CaltechAUTHORS",
    id: `r${year}-${n}`,
    title: `Title ${year}-${n}`,
    pub_date: `(${year})`,
    creators: [],
    type: "article",
  };
}

function render(years: number[]) {
  const win = loadUI();
  const root = new FakeEl("section");
  const config = { show_year_headings: true, parent_element: root };
  const self = {
    getAttribute: (k: string) => (k === "viewer" ? config : undefined),
    hasAttribute: () => false,
    pipeline: win.CL.pipeline,
  };
  const records = years.map((y, i) => record(y, i));
  win.CL.viewer.call(self, records, "");
  return root;
}

function jumpList(root: FakeEl): FakeEl {
  const jl = root.children.find((c: any) => c.classes && c.classes.has("jump-list"));
  assert(jl, "expected a .jump-list element");
  return jl;
}

// Issue #6: the year links were appended with nothing between them, so a long
// publication history could never wrap and overflowed the page.
Deno.test("year jump list links are separated by whitespace so they can wrap (issue #6)", () => {
  const years = [2025, 2024, 2023, 2022, 2021, 2020];
  const jl = jumpList(render(years));
  const labels = jl.children.filter((c: any) => c.tagName === "a");
  assertEquals(labels.length, years.length);
  for (let i = 0; i < jl.children.length - 1; i++) {
    const a = jl.children[i], b = jl.children[i + 1];
    if (a.tagName === "a" && b.tagName === "a") {
      assert(false, `links ${i} and ${i + 1} are adjacent with no whitespace between them`);
    }
  }
  // and the separator really is whitespace
  const seps = jl.children.filter((c: any) => c.tagName !== "a");
  assert(seps.length >= years.length - 1, "expected a separator between each pair of links");
  seps.forEach((s: any) => assert(/^\s+$/.test(s.text ?? s), "separator must be whitespace"));
});

Deno.test("the jump list keeps its class names and link targets (existing embed CSS depends on them)", () => {
  const jl = jumpList(render([2024, 2023]));
  const labels = jl.children.filter((c: any) => c.tagName === "a");
  labels.forEach((a: any) => assert(a.classes.has("jump-list-label")));
  assertEquals(labels.map((a: any) => a.attrs.href), ["#2024", "#2023"]);
  assertEquals(jl.tagName, "div");
});
