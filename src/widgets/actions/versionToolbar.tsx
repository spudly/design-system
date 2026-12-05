import type { ReactNode } from "react";

import { Badge } from "../data/Badge.js";
import { SelectField } from "../form/SelectField.js";

import { Toolbar } from "./Toolbar.js";

/**
 * The version-picker toolbar the Toolbar and ActionsComposite
 * stories both render (#979 final tranche): a status badge
 * beside the version select, shared so the two stories cannot
 * drift apart.
 */
export function VersionToolbar(): ReactNode {
  return (
    <Toolbar>
      <Badge tone="info">Evolving</Badge>
      <SelectField
        label="Version"
        value="v3"
        options={[
          { value: "v3", label: "v3 — Active" },
          { value: "v2", label: "v2" },
          { value: "v1", label: "v1" },
        ]}
        onValueChange={() => {
          /* noop */
        }}
        grow
      />
    </Toolbar>
  );
}
