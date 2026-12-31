// frame-border-mu: decorative frame / border SVG generator (original, no dependencies)
(function (root) {
  "use strict";
  var STYLES = ["double", "corner", "stitch", "dots", "scallop"];
  var PRESETS = [
    { name: "きなり", bg: "#fffaf0", frame: "#b98a4a" },
    { name: "さくら", bg: "#fff5f7", frame: "#e58aa5" },
    { name: "うみ",   bg: "#f2f8fc", frame: "#4a86b9" },
    { name: "もり",   bg: "#f4f9f1", frame: "#5f9455" },
    { name: "よる",   bg: "#23283d", frame: "#d9c27a" },
    { name: "すみ",   bg: "#ffffff", frame: "#333333" }
  ];
  function clamp(v, lo, hi, dflt) {
    v = Number(v);
    if (!isFinite(v)) return dflt;
    return Math.min(hi, Math.max(lo, v));
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function normalize(o) {
    o = o || {};
    return {
      style: STYLES.indexOf(o.style) >= 0 ? o.style : "double",
      bg: /^#[0-9a-fA-F]{6}$/.test(o.bg || "") ? o.bg : "#fffaf0",
      frame: /^#[0-9a-fA-F]{6}$/.test(o.frame || "") ? o.frame : "#b98a4a",
      thickness: clamp(o.thickness, 1, 16, 4),
      inset: clamp(o.inset, 8, 90, 36),
      radius: clamp(o.radius, 0, 60, 18),
      transparent: !!o.transparent,
      text: String(o.text == null ? "" : o.text).slice(0, 60)
    };
  }
  function perimeterPoints(x, y, w, h, spacing) {
    var pts = [], i, n;
    n = Math.max(2, Math.round(w / spacing));
    for (i = 0; i <= n; i++) pts.push([x + (w * i) / n, y]);
    n = Math.max(2, Math.round(h / spacing));
    for (i = 1; i <= n; i++) pts.push([x + w, y + (h * i) / n]);
    n = Math.max(2, Math.round(w / spacing));
    for (i = 1; i <= n; i++) pts.push([x + w - (w * i) / n, y + h]);
    n = Math.max(2, Math.round(h / spacing));
    for (i = 1; i < n; i++) pts.push([x, y + h - (h * i) / n]);
    return pts;
  }
  function frameSVG(o, W, H) {
    o = normalize(o);
    W = clamp(W, 200, 4000, 1200); H = clamp(H, 200, 4000, 630);
    var m = o.inset, t = o.thickness, c = o.frame;
    var x = m, y = m, w = W - 2 * m, h = H - 2 * m, r = Math.min(o.radius, w / 2, h / 2);
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H +
      '" viewBox="0 0 ' + W + " " + H + '">');
    if (!o.transparent) s.push('<rect width="' + W + '" height="' + H + '" fill="' + o.bg + '"/>');
    function rect(ox, oy, ow, oh, sw, extra) {
      return '<rect x="' + ox + '" y="' + oy + '" width="' + ow + '" height="' + oh +
        '" rx="' + r + '" fill="none" stroke="' + c + '" stroke-width="' + sw + '"' + (extra || "") + "/>";
    }
    if (o.style === "double") {
      s.push(rect(x, y, w, h, t));
      var d = t * 2.4 + 4;
      s.push(rect(x + d, y + d, w - 2 * d, h - 2 * d, Math.max(1, t * 0.45)));
    } else if (o.style === "corner") {
      s.push(rect(x, y, w, h, Math.max(1, t * 0.45)));
      var L = Math.min(120, w * 0.22, h * 0.32), ct = t * 1.8;
      var corners = [[x, y, 1, 1], [x + w, y, -1, 1], [x + w, y + h, -1, -1], [x, y + h, 1, -1]];
      corners.forEach(function (k) {
        s.push('<path d="M ' + (k[0] + k[2] * L) + " " + k[1] + " L " + k[0] + " " + k[1] +
          " L " + k[0] + " " + (k[1] + k[3] * L) + '" fill="none" stroke="' + c +
          '" stroke-width="' + ct + '" stroke-linecap="round"/>');
        var dx = k[0] + k[2] * 26, dy = k[1] + k[3] * 26, ds = 7 + t;
        s.push('<path d="M ' + dx + " " + (dy - ds) + " L " + (dx + ds) + " " + dy +
          " L " + dx + " " + (dy + ds) + " L " + (dx - ds) + " " + dy + ' Z" fill="' + c + '"/>');
      });
    } else if (o.style === "stitch") {
      s.push(rect(x, y, w, h, t, ' stroke-dasharray="' + (t * 3.2) + " " + (t * 2.2) +
        '" stroke-linecap="round"'));
      var d2 = t * 3 + 8;
      s.push(rect(x + d2, y + d2, w - 2 * d2, h - 2 * d2, Math.max(1, t * 0.4)));
    } else if (o.style === "dots") {
      var spacing = Math.max(22, t * 7);
      perimeterPoints(x, y, w, h, spacing).forEach(function (p) {
        s.push('<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) +
          '" r="' + (t * 0.9 + 1).toFixed(1) + '" fill="' + c + '"/>');
      });
    } else { // scallop: overlapping circles on the border line
      var sp2 = Math.max(26, t * 8);
      s.push(rect(x, y, w, h, Math.max(1, t * 0.4)));
      perimeterPoints(x, y, w, h, sp2).forEach(function (p) {
        s.push('<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) +
          '" r="' + (sp2 * 0.42).toFixed(1) + '" fill="none" stroke="' + c +
          '" stroke-width="' + Math.max(1.5, t * 0.7).toFixed(1) + '"/>');
      });
    }
    if (o.text) {
      var lines = o.text.split("\n").slice(0, 3);
      var fs = 44, startY = H / 2 - ((lines.length - 1) * fs * 0.65);
      lines.forEach(function (line, i) {
        s.push('<text x="' + W / 2 + '" y="' + (startY + i * fs * 1.3) +
          '" text-anchor="middle" dominant-baseline="middle" font-size="' + fs +
          '" font-family="sans-serif" fill="' + c + '">' + esc(line) + "</text>");
      });
    }
    s.push("</svg>");
    return s.join("\n");
  }
  var api = { STYLES: STYLES, PRESETS: PRESETS, normalize: normalize, frameSVG: frameSVG, esc: esc };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.FrameBorderMu = api;
})(typeof window !== "undefined" ? window : globalThis);
