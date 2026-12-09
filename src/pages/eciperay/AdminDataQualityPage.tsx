/* eslint-disable max-lines -- single cohesive page component (queue list, filter/grouping, provenance editor, and action state in one definition); splitting it would scatter one page across files (#902 T4) */
import { useState } from "react";

import { BigFooterShell, type BigFooterData } from "../../widgets/content/BigFooter.js";
import { AdminSectionNav, type AdminSectionNavData } from "../shared/AdminSectionNav.js";
import { Alert } from "../../widgets/feedback/Alert.js";
import { Badge } from "../../widgets/data/Badge.js";
import { BoxSkeleton } from "../../widgets/feedback/BoxSkeleton.js";
import { Button } from "../../widgets/actions/Button.js";
import { Card } from "../../widgets/layout/Card.js";
import { Col } from "../../widgets/layout/Col.js";
import { EmptyState } from "../../views/shared/EmptyState.js";
import { LoadingScope } from "../../contexts/LoadingScope.js";
import { Row } from "../../widgets/layout/Row.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { SelectField } from "../../widgets/form/SelectField.js";
import { Text } from "../../widgets/data/Text.js";
import { TextField } from "../../widgets/form/TextField.js";
import { TextLink } from "../../widgets/actions/TextLink.js";
import { Thumbnail } from "../../widgets/data/Thumbnail.js";

/**
 * AdminDataQualityPage (#1001, companion to eciperay #831):
 * the admin data-quality queue — recipes across ALL users
 * that have warnings or missing data, with the mechanical
 * fixes in-page and editor deep links for editorial warnings.
 * The eciperay host wires the aggregate endpoint's rows and
 * the five action endpoints to this composition; the DS owns
 * the rendering, following the TagsPage (#374) pattern:
 *
 * - While an operation runs for a row (#1112), that row's
 *   action shows its in-flight label and every action on the
 *   row is disabled, so operations never stack on one row.
 *   A successful operation renders a dismissible success
 *   `Alert` naming it (following the failure alert's pattern),
 *   because its effect is not always obvious from the row.
 * - Mutating handlers report failure by returning `false`
 *   (synchronously or from a promise) or by rejecting; any
 *   other result is success. A failure renders the page-level
 *   dismissible error `Alert` naming the failed operation —
 *   there is no error-string prop; the copy is the page's own.
 * - While `loading`, the list renders exactly 3 skeleton rows
 *   and no real content; the title and filter stay rendered.
 * - An empty queue renders the DS EmptyState; a filter that
 *   matches nothing renders it with the filter's own copy.
 *
 * Filter/group: the filter control selects one issue kind
 * (or all); with "all" selected the rows are GROUPED under
 * one section heading per issue kind they carry (a row with
 * two issues appears under both headings), and with a kind
 * selected only that kind's section renders.
 *
 * Action eligibility is derived from the row data, the way
 * the host's endpoints enforce it (eciperay #831, Stephen's
 * 2026-12-03 answers):
 * - Generate image is offered only on a `no-image` row and
 *   Run linking only on a `never-linked` row — the mechanical
 *   fix for the issue the row actually has.
 * - Reword is offered only on PRIVATE recipes.
 * - Make public is offered only on non-public recipes, and
 *   is DISABLED while provenance is null, with a "Set
 *   provenance first" note on the row: provenance is required
 *   before a recipe can be made public, and an explicit
 *   `unknown` source satisfies the requirement.
 *
 * Provenance editor: the row's Set/Edit provenance action
 * opens an inline editor — a source select carrying every
 * provenance source (including `unknown` and
 * `import_cookbook_photo`) and a detail field whose meaning
 * follows the source: `import_url` requires a valid http(s)
 * URL detail (Save stays disabled and an error line shows
 * until the detail parses as one), `import_cookbook_photo`
 * and `other` take free-text detail, and the remaining
 * sources carry no detail (saved as null).
 *
 * Editorial warnings (unmentioned-ingredient,
 * missing-ingredient, collective-mention) render as deep
 * links into the recipe editor when the host supplies the
 * warning's `editorHref`; without one the warning renders as
 * plain text — the page never invents a destination.
 *
 * Admin section navigation (#1018): when the host supplies
 * `adminNav`, the page renders the shared AdminSectionNav
 * under its title — the admin sections (Tags, Data Quality)
 * as real links with this page's section marked current, so
 * the admin pages are reachable from each other. The host
 * supplies the destinations; the DS owns the composition.
 */

/**
 * What a mutating handler may return (#374 pattern, as on
 * TagsPage): `false` reports failure, as does a rejection;
 * every other result is success. `unknown` on purpose, so
 * handlers returning an action result stay assignable.
 */
export type AdminDataQualityOperationResult = unknown;

export type AdminDataQualityIssueKind =
  | "no-image"
  | "no-provenance"
  | "never-linked"
  | "unmentioned-ingredient"
  | "missing-ingredient"
  | "collective-mention"
  | "needs-reword";

/** Every provenance source the host's model carries (eciperay #609 + the #831 `unknown`). */
export type AdminDataQualityProvenanceSource =
  | "original"
  | "ai_generated"
  | "import_url"
  | "import_cookbook_photo"
  | "import_text"
  | "import_bulk"
  | "shared_clone"
  | "other"
  | "unknown";

export type AdminDataQualityProvenance = {
  source: AdminDataQualityProvenanceSource;
  /** Source URL for import_url, cookbook identification for
   * import_cookbook_photo, free text for other; null otherwise. */
  detail: string | null;
};

/**
 * One editorial warning on a queued recipe, mirroring the
 * host's warnings engine. `editorHref` is the host-supplied
 * deep link into the recipe editor for this warning; omit it
 * and the warning renders as plain text.
 */
export type AdminDataQualityWarning =
  | { kind: "unmentioned-ingredient"; ingredientName: string; editorHref?: string }
  | { kind: "missing-ingredient"; ingredientName: string; stepNumber: number; editorHref?: string }
  | { kind: "collective-mention"; term: string; stepNumber: number; editorHref?: string };

export type AdminDataQualityRow = {
  recipeId: string;
  versionId: string;
  title: string;
  ownerEmail: string;
  visibility: "private" | "unlisted" | "public";
  imageUrl: string | null;
  provenance: AdminDataQualityProvenance | null;
  warnings: AdminDataQualityWarning[];
  issues: AdminDataQualityIssueKind[];
};

type AdminDataQualityFailedOperation =
  | "generateImage"
  | "runLinking"
  | "setProvenance"
  | "reword"
  | "makePublic";

const failureMessages: Record<AdminDataQualityFailedOperation, string> = {
  generateImage: "Couldn't generate the image. Please try again.",
  runLinking: "Couldn't run the linking pass. Please try again.",
  setProvenance: "Couldn't save the provenance. Please try again.",
  reword: "Couldn't reword the recipe. Please try again.",
  makePublic: "Couldn't make the recipe public. Please try again.",
};

const inFlightLabels: Record<AdminDataQualityFailedOperation, string> = {
  generateImage: "Generating…",
  runLinking: "Linking…",
  setProvenance: "Saving…",
  reword: "Rewording…",
  makePublic: "Making public…",
};

const successMessages: Record<AdminDataQualityFailedOperation, string> = {
  generateImage: "Image generated.",
  runLinking: "Linking pass completed.",
  setProvenance: "Provenance saved.",
  reword: "Recipe reworded.",
  makePublic: "Recipe made public.",
};

/** The operation currently running for a row, if any (#1112). */
export type AdminDataQualityPendingOperation = {
  recipeId: string;
  operation: AdminDataQualityFailedOperation;
};

export const adminDataQualityIssueKindLabels: Record<AdminDataQualityIssueKind, string> = {
  "no-image": "No image",
  "no-provenance": "No provenance",
  "never-linked": "Never linked",
  "unmentioned-ingredient": "Unmentioned ingredient",
  "missing-ingredient": "Missing ingredient",
  "collective-mention": "Collective mention",
  "needs-reword": "Needs reword",
};

const ISSUE_KINDS = Object.keys(
  adminDataQualityIssueKindLabels,
) as AdminDataQualityIssueKind[];

/** How a source's detail field behaves in the provenance editor. */
type ProvenanceDetailKind = "url" | "free-text" | "none";

export const adminDataQualityProvenanceOptions: {
  value: AdminDataQualityProvenanceSource;
  label: string;
  detail: ProvenanceDetailKind;
  detailLabel?: string;
}[] = [
  { value: "original", label: "Original", detail: "none" },
  { value: "ai_generated", label: "AI generated", detail: "none" },
  { value: "import_url", label: "Imported from a URL", detail: "url", detailLabel: "Source URL" },
  {
    value: "import_cookbook_photo",
    label: "Imported from a cookbook photo",
    detail: "free-text",
    detailLabel: "Cookbook",
  },
  { value: "import_text", label: "Imported from text", detail: "none" },
  { value: "import_bulk", label: "Bulk import", detail: "none" },
  { value: "shared_clone", label: "Shared copy", detail: "none" },
  { value: "other", label: "Other", detail: "free-text", detailLabel: "Source detail" },
  { value: "unknown", label: "Unknown", detail: "none" },
];

function provenanceOption(source: AdminDataQualityProvenanceSource) {
  return adminDataQualityProvenanceOptions.find((option) => option.value === source);
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function warningLabel(warning: AdminDataQualityWarning): string {
  switch (warning.kind) {
    case "unmentioned-ingredient": {
      return `Unmentioned ingredient: ${warning.ingredientName}`;
    }
    case "missing-ingredient": {
      return `Missing ingredient: ${warning.ingredientName} (step ${warning.stepNumber})`;
    }
    case "collective-mention": {
      return `Collective mention: ${warning.term} (step ${warning.stepNumber})`;
    }
  }
}

const LOADING_ROW_KEYS = ["loading-1", "loading-2", "loading-3"] as const;

export type AdminDataQualityPageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  /**
   * The admin section navigation data (#1018): one object
   * supplied by the host naming the admin sections (Tags, Data
   * Quality) as real hrefs with this page's section as
   * `current`; see AdminSectionNav. Absent, the page renders no
   * admin nav (the pre-#1018 rendering).
   */
  adminNav?: AdminSectionNavData;
  /** The data-quality rows to render, one per flagged record the host's check produced. */
  rows: AdminDataQualityRow[];
  /** Whether the host is still loading the rows; while true, the page renders its loading state instead of the table. */
  loading?: boolean;
  /** Generates the recipe's image; returning `false` (or rejecting) reports failure. */
  onGenerateImage: (recipeId: string) => AdminDataQualityOperationResult;
  /** Runs the linking pass; returning `false` (or rejecting) reports failure. */
  onRunLinking: (recipeId: string) => AdminDataQualityOperationResult;
  /** Saves the provenance editor's value; returning `false` (or rejecting) reports failure. */
  onSetProvenance: (
    recipeId: string,
    provenance: AdminDataQualityProvenance,
  ) => AdminDataQualityOperationResult;
  /** AI-rewords the recipe (private rows only); returning `false` (or rejecting) reports failure. */
  onReword: (recipeId: string) => AdminDataQualityOperationResult;
  /** Makes the recipe public; returning `false` (or rejecting) reports failure. */
  onMakePublic: (recipeId: string) => AdminDataQualityOperationResult;
  /**
   * Seeds the failed-operation state: the error alert for the
   * named operation renders from the first frame (for static
   * captures, which never press a control — the TagsPage
   * `initialFailedOperation` pattern).
   */
  initialFailedOperation?: AdminDataQualityFailedOperation | null;
  /**
   * Seeds the succeeded-operation state: the success alert for
   * the named operation renders from the first frame (for static
   * captures, following the `initialFailedOperation` pattern).
   */
  initialSucceededOperation?: AdminDataQualityFailedOperation | null;
  /**
   * Seeds the in-flight state for a row (for static captures of
   * the busy state); hosts normally leave this unset.
   */
  initialPendingOperation?: AdminDataQualityPendingOperation | null;
  /**
   * Seeds the provenance editor open on the named row (for
   * static captures); hosts normally leave this unset.
   */
  initialEditingProvenanceRecipeId?: string | null;
};

export function AdminDataQualityPage({
  rows,
  loading = false,
  onGenerateImage,
  onRunLinking,
  onSetProvenance,
  onReword,
  onMakePublic,
  initialFailedOperation = null,
  initialSucceededOperation = null,
  initialPendingOperation = null,
  initialEditingProvenanceRecipeId = null,
  footer,
  adminNav,
}: AdminDataQualityPageProps) {
  const [failedOperation, setFailedOperation] =
    useState<AdminDataQualityFailedOperation | null>(initialFailedOperation);
  const [succeededOperation, setSucceededOperation] =
    useState<AdminDataQualityFailedOperation | null>(initialSucceededOperation);
  const [pendingOperation, setPendingOperation] =
    useState<AdminDataQualityPendingOperation | null>(initialPendingOperation);
  const [filter, setFilter] = useState<string>("all");
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(
    initialEditingProvenanceRecipeId,
  );
  const [provenanceSource, setProvenanceSource] =
    useState<AdminDataQualityProvenanceSource>("unknown");
  const [provenanceDetail, setProvenanceDetail] = useState("");

  const runOperation = async (
    operation: AdminDataQualityFailedOperation,
    recipeId: string,
    action: () => AdminDataQualityOperationResult,
  ): Promise<boolean> => {
    setPendingOperation({ recipeId, operation });
    setSucceededOperation(null);
    try {
      const result = await action();
      if (result === false) {
        setFailedOperation(operation);
      } else {
        setFailedOperation(null);
        setSucceededOperation(operation);
      }
      return result !== false;
    } catch {
      setFailedOperation(operation);
      return false;
    } finally {
      setPendingOperation(null);
    }
  };

  const isRowPending = (row: AdminDataQualityRow) => pendingOperation?.recipeId === row.recipeId;
  const isOperationPending = (row: AdminDataQualityRow, operation: AdminDataQualityFailedOperation) =>
    pendingOperation?.recipeId === row.recipeId && pendingOperation.operation === operation;

  const startProvenanceEdit = (row: AdminDataQualityRow) => {
    setEditingRecipeId(row.recipeId);
    setProvenanceSource(row.provenance?.source ?? "unknown");
    setProvenanceDetail(row.provenance?.detail ?? "");
  };

  const selectedOption = provenanceOption(provenanceSource);
  const detailKind = selectedOption?.detail ?? "none";
  const urlDetailInvalid = detailKind === "url" && !isValidHttpUrl(provenanceDetail);

  const handleSaveProvenance = (row: AdminDataQualityRow) => {
    if (urlDetailInvalid) return;
    const detail =
      detailKind === "none" ? null : provenanceDetail.trim() === "" ? null : provenanceDetail.trim();
    void runOperation("setProvenance", row.recipeId, () =>
      onSetProvenance(row.recipeId, { source: provenanceSource, detail }),
    ).then((ok) => {
      if (ok) setEditingRecipeId(null);
    });
  };

  const visibleKinds = ISSUE_KINDS.filter(
    (kind) =>
      (filter === "all" || filter === kind) && rows.some((row) => row.issues.includes(kind)),
  );

  const renderRowHeader = (row: AdminDataQualityRow) => (
    <>
      <Row gap="m" wrap>
        {row.imageUrl ? (
          <Thumbnail variant="row" src={row.imageUrl} accessibilityLabel={row.title} />
        ) : null}
        <Col gap="xs">
          <Text variant="strong">{row.title}</Text>
          <Text variant="hint">{row.ownerEmail}</Text>
          <Text variant="hint">
            {row.visibility}
            {" · "}
            {row.provenance
              ? `Provenance: ${provenanceOption(row.provenance.source)?.label ?? row.provenance.source}${row.provenance.detail ? ` — ${row.provenance.detail}` : ""}`
              : "Provenance: Not set"}
          </Text>
        </Col>
      </Row>
      <Row gap="s" wrap>
        {row.issues.map((kind) => (
          <Badge key={kind} tone="warning">
            {adminDataQualityIssueKindLabels[kind]}
          </Badge>
        ))}
      </Row>
    </>
  );

  const renderRowWarnings = (row: AdminDataQualityRow) =>
    row.warnings.length > 0 ? (
      <Col gap="xs">
        {row.warnings.map((warning) =>
          warning.editorHref ? (
            <TextLink key={warningLabel(warning)} href={warning.editorHref}>
              {warningLabel(warning)}
            </TextLink>
          ) : (
            <Text key={warningLabel(warning)} variant="hint">
              {warningLabel(warning)}
            </Text>
          ),
        )}
      </Col>
    ) : null;

  const renderProvenanceDetailField = () =>
    detailKind === "none" ? null : (
      <TextField
        label={selectedOption?.detailLabel ?? "Source detail"}
        placeholder={detailKind === "url" ? "https://example.com/recipe" : undefined}
        value={provenanceDetail}
        onChangeText={setProvenanceDetail}
        accessibilityLabel={selectedOption?.detailLabel ?? "Source detail"}
      />
    );

  const renderProvenanceEditorActions = (row: AdminDataQualityRow) => (
    <Row gap="s" wrap>
      <Button
        variant="secondary"
        disabled={isRowPending(row)}
        onPress={() => {
          setEditingRecipeId(null);
        }}
        accessibilityLabel="Cancel provenance edit"
      >
        Cancel
      </Button>
      <Button
        variant="primary"
        disabled={urlDetailInvalid || isRowPending(row)}
        onPress={() => {
          handleSaveProvenance(row);
        }}
        accessibilityLabel={`Save provenance for ${row.title}`}
      >
        {isOperationPending(row, "setProvenance") ? inFlightLabels.setProvenance : "Save provenance"}
      </Button>
    </Row>
  );

  const renderProvenanceEditor = (row: AdminDataQualityRow) => (
    <Col gap="m">
      <SelectField
        label="Provenance source"
        options={adminDataQualityProvenanceOptions.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        value={provenanceSource}
        onValueChange={(value) => {
          setProvenanceSource(value as AdminDataQualityProvenanceSource);
        }}
      />
      {renderProvenanceDetailField()}
      {urlDetailInvalid ? (
        <Text variant="error">Enter a valid http(s) URL for the source.</Text>
      ) : null}
      {renderProvenanceEditorActions(row)}
    </Col>
  );

  const renderImageAndLinkingActions = (row: AdminDataQualityRow) => (
    <>
      {row.issues.includes("no-image") ? (
        <Button
          size="sm"
          variant="secondary"
          disabled={isRowPending(row)}
          accessibilityLabel={`Generate image for ${row.title}`}
          onPress={() => {
            void runOperation("generateImage", row.recipeId, () => onGenerateImage(row.recipeId));
          }}
        >
          {isOperationPending(row, "generateImage") ? inFlightLabels.generateImage : "Generate image"}
        </Button>
      ) : null}
      {row.issues.includes("never-linked") ? (
        <Button
          size="sm"
          variant="secondary"
          disabled={isRowPending(row)}
          accessibilityLabel={`Run linking for ${row.title}`}
          onPress={() => {
            void runOperation("runLinking", row.recipeId, () => onRunLinking(row.recipeId));
          }}
        >
          {isOperationPending(row, "runLinking") ? inFlightLabels.runLinking : "Run linking"}
        </Button>
      ) : null}
    </>
  );

  const renderProvenanceButton = (row: AdminDataQualityRow) => (
    <Button
      size="sm"
      variant="secondary"
      disabled={isRowPending(row)}
      accessibilityLabel={`Set provenance for ${row.title}`}
      onPress={() => {
        startProvenanceEdit(row);
      }}
    >
      {row.provenance ? "Edit provenance" : "Set provenance"}
    </Button>
  );

  const renderRewordAndPublicActions = (row: AdminDataQualityRow) => (
    <>
      {row.visibility === "private" ? (
        <Button
          size="sm"
          variant="secondary"
          disabled={isRowPending(row)}
          accessibilityLabel={`Reword ${row.title}`}
          onPress={() => {
            void runOperation("reword", row.recipeId, () => onReword(row.recipeId));
          }}
        >
          {isOperationPending(row, "reword") ? inFlightLabels.reword : "Reword"}
        </Button>
      ) : null}
      {row.visibility === "public" ? null : (
        <Button
          size="sm"
          variant="primary"
          disabled={row.provenance === null || isRowPending(row)}
          accessibilityLabel={`Make ${row.title} public`}
          onPress={() => {
            void runOperation("makePublic", row.recipeId, () => onMakePublic(row.recipeId));
          }}
        >
          {isOperationPending(row, "makePublic") ? inFlightLabels.makePublic : "Make public"}
        </Button>
      )}
    </>
  );

  const renderRowActions = (row: AdminDataQualityRow) => (
    <Col gap="s">
      <Row gap="s" wrap>
        {renderImageAndLinkingActions(row)}
        {renderProvenanceButton(row)}
        {renderRewordAndPublicActions(row)}
      </Row>
      {row.visibility !== "public" && row.provenance === null ? (
        <Text variant="hint">Set provenance first — a recipe needs provenance before it can be made public.</Text>
      ) : null}
    </Col>
  );

  const renderRow = (row: AdminDataQualityRow) => (
    <Card key={row.recipeId} variant="compact">
      <Col gap="m">
        {renderRowHeader(row)}
        {renderRowWarnings(row)}
        {editingRecipeId === row.recipeId
          ? renderProvenanceEditor(row)
          : renderRowActions(row)}
      </Col>
    </Card>
  );

  return (
    <BigFooterShell footer={footer}>
      <ScreenContainer>
        <Col gap="xxl">
          <Text variant="title">Data quality</Text>
          {adminNav ? <AdminSectionNav nav={adminNav} /> : null}
          {failedOperation ? (
            <Alert
              severity="error"
              dismissible
              onDismiss={() => {
                setFailedOperation(null);
              }}
            >
              {failureMessages[failedOperation]}
            </Alert>
          ) : null}
          {succeededOperation ? (
            <Alert
              severity="success"
              dismissible
              onDismiss={() => {
                setSucceededOperation(null);
              }}
            >
              {successMessages[succeededOperation]}
            </Alert>
          ) : null}
          <SelectField
            label="Filter by issue"
            options={[
              { value: "all", label: "All issues" },
              ...ISSUE_KINDS.map((kind) => ({
                value: kind,
                label: adminDataQualityIssueKindLabels[kind],
              })),
            ]}
            value={filter}
            onValueChange={setFilter}
          />
          {loading ? (
            <LoadingScope active>
              <Col gap="s">
                {LOADING_ROW_KEYS.map((key) => (
                  <Card key={key} variant="compact">
                    <Col gap="s">
                      <BoxSkeleton width={220} height={20} />
                      <BoxSkeleton width={160} height={16} />
                      <BoxSkeleton width={120} height={16} />
                    </Col>
                  </Card>
                ))}
              </Col>
            </LoadingScope>
          ) : rows.length === 0 ? (
            <EmptyState
              title="No recipes need attention."
              body="Every recipe has an image, provenance, linking, and no warnings."
            />
          ) : visibleKinds.length === 0 ? (
            <EmptyState
              title="No recipes match this filter."
              body="Try a different issue kind."
            />
          ) : (
            visibleKinds.map((kind) => (
              <Col key={kind} gap="s">
                <Text variant="subheading">{adminDataQualityIssueKindLabels[kind]}</Text>
                {rows
                  .filter((row) => row.issues.includes(kind))
                  .map((row) => renderRow(row))}
              </Col>
            ))
          )}
        </Col>
      </ScreenContainer>
    </BigFooterShell>
  );
}
