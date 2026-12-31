const assert = require("assert");
const F = require("./frame-mu.js");
let n = 0;
for (const style of F.STYLES) {
  for (const p of F.PRESETS) {
    for (const transparent of [false, true]) {
      const svg = F.frameSVG({ style, bg: p.bg, frame: p.frame, transparent, text: "テスト\n2行目" }, 1200, 630);
      assert.ok(svg.startsWith("<svg"), style);
      assert.ok(svg.endsWith("</svg>"), style);
      assert.ok(svg.includes(p.frame), style + " frame color");
      if (transparent) assert.ok(!svg.includes('fill="' + p.bg + '"/>'), "transparent omits bg");
      else assert.ok(svg.includes(p.bg), "bg present");
      n++;
    }
  }
}
// escaping
const x = F.frameSVG({ text: '<script>&"' }, 800, 600);
assert.ok(!x.includes("<script>") && x.includes("&lt;script&gt;"), "text escaped");
// clamping / invalid input
const c = F.normalize({ style: "nope", thickness: 999, inset: -5, bg: "red" });
assert.strictEqual(c.style, "double");
assert.strictEqual(c.thickness, 16);
assert.strictEqual(c.inset, 8);
assert.strictEqual(c.bg, "#fffaf0");
// dots/scallop actually draw many circles
assert.ok((F.frameSVG({ style: "dots" }, 1200, 630).match(/<circle/g) || []).length > 40);
assert.ok((F.frameSVG({ style: "scallop" }, 1200, 630).match(/<circle/g) || []).length > 30);
console.log("OK " + n + " combos + escape/clamp checks");
