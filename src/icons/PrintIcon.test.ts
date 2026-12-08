/** Per-module tests split from icons.test.ts (#1103). */
import "../../test/registerSvgStub.js";
import assert from "node:assert/strict";
import { test } from "node:test";

import * as icons from "../../test/iconsShared.js";

void test("printer and share-2 use the official Feather element data (#187)", async () => {
  const { dataOf } = icons;
  const printer = await dataOf("PrintIcon");
  // printer: tray polyline, body path, output rect.
  assert.ok(printer.includes('"points":"6 9 6 2 18 2 18 9"'), "PrintIcon lost its tray polyline");
  assert.ok(
    printer.includes('"kind":"rect","x":"6","y":"14","width":"12","height":"8"'),
    "PrintIcon lost its output rect",
  );
  const share = await dataOf("ShareIcon");
  // share-2: three circles joined by two lines.
  assert.ok(
    share.includes('"kind":"circle","cx":"18","cy":"5","r":"3"'),
    "ShareIcon lost its top circle",
  );
  assert.ok(
    share.includes('"kind":"circle","cx":"6","cy":"12","r":"3"'),
    "ShareIcon lost its middle circle",
  );
  assert.ok(
    share.includes('"kind":"circle","cx":"18","cy":"19","r":"3"'),
    "ShareIcon lost its bottom circle",
  );
  assert.ok(
    share.includes('"x1":"8.59","y1":"13.51","x2":"15.42","y2":"17.49"'),
    "ShareIcon lost its lower connector line",
  );
  assert.ok(
    share.includes('"x1":"15.41","y1":"6.51","x2":"8.59","y2":"10.49"'),
    "ShareIcon lost its upper connector line",
  );
});
