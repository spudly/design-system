/** Per-module tests split from icons.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("printer and share use the official Feather element data (#187, #974)", async () => {
  const { dataOf } = icons;
  const printer = await dataOf("PrintIcon");
  // printer: tray polyline, body path, output rect.
  assert.ok(printer.includes('"points":"6 9 6 2 18 2 18 9"'), "PrintIcon lost its tray polyline");
  assert.ok(
    printer.includes('"kind":"rect","x":"6","y":"14","width":"12","height":"8"'),
    "PrintIcon lost its output rect",
  );
  const share = await dataOf("ShareIcon");
  // share (#974): the tray-and-arrow glyph — tray path, arrowhead
  // polyline, and the arrow's shaft line. (Was share-2's three
  // connected dots until #974 matched the visual direction.)
  assert.ok(
    share.includes('"d":"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"'),
    "ShareIcon lost its tray path",
  );
  assert.ok(
    share.includes('"points":"16 6 12 2 8 6"'),
    "ShareIcon lost its arrowhead polyline",
  );
  assert.ok(
    share.includes('"x1":"12","y1":"2","x2":"12","y2":"15"'),
    "ShareIcon lost its arrow shaft line",
  );
});
