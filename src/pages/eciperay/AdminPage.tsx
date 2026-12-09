import { BigFooterShell, type BigFooterData } from "../../widgets/content/BigFooter.js";
import { AdminSectionNav, type AdminSectionNavData } from "../shared/AdminSectionNav.js";
import { Col } from "../../widgets/layout/Col.js";
import { EmptyState } from "../../views/shared/EmptyState.js";
import { OptionCard } from "../../widgets/content/OptionCard.js";
import { ScreenContainer } from "../../widgets/layout/ScreenContainer.js";
import { Text } from "../../widgets/data/Text.js";

/**
 * AdminPage (#1111): the admin landing page — the third
 * eciperay admin page, alongside TagsPage and
 * AdminDataQualityPage. The host previously rendered this
 * landing as raw markup (eciperay #943): a bare heading and a
 * list of plain links, with no AdminSectionNav and with its
 * section links rendering as body text instead of links.
 * This page owns the composition the way the other admin
 * pages do.
 *
 * Admin section navigation (#1018): when the host supplies
 * `adminNav`, the page renders the shared AdminSectionNav
 * under its title — the admin sections as real links with
 * this page's section marked current, so the admin pages are
 * reachable from each other. The host supplies the
 * destinations; the DS owns the composition.
 *
 * Section entries: the host supplies each admin section as
 * data — a label, a description, and a destination href —
 * and the page renders each entry as an OptionCard in its
 * href form, so the whole row is a real link (a navigating
 * control is a link with an href, #248) with the label as
 * its headline and the description as its supporting text.
 * The host owns the content and destinations; the DS owns
 * the composition and styling. An empty section list renders
 * the DS EmptyState instead of a blank list.
 */

export type AdminPageSection = {
  /** The section's label, rendered as the entry's headline and link name. */
  label: string;
  /** What the section is for, rendered as supporting text under the label. */
  description: string;
  /**
   * The section's destination — the entry renders as a link
   * carrying this href (#248). Native contract (shared by
   * every DS href form): the href is forwarded verbatim to
   * the platform link path, which requires a scheme-bearing
   * URL an installed app can open — so on native the host
   * passes absolute URLs; root-relative paths are web-form
   * destinations.
   */
  href: string;
};

export type AdminPageProps = {
  /** The page footer data (#410): one footer object supplied by the host; see BigFooter. */
  footer?: BigFooterData;
  /**
   * The admin section navigation data (#1018): one object
   * supplied by the host naming the admin sections as real
   * hrefs with this page's section as `current`; see
   * AdminSectionNav. Absent, the page renders no admin nav.
   */
  adminNav?: AdminSectionNavData;
  /** The admin sections to list, in display order; each renders as one link card. */
  sections: AdminPageSection[];
};

export function AdminPage({ sections, footer, adminNav }: AdminPageProps) {
  return (
    <BigFooterShell footer={footer}>
      <ScreenContainer>
        <Col gap="xxl">
          <Text variant="title">Admin</Text>
          {adminNav ? <AdminSectionNav nav={adminNav} /> : null}
          {sections.length === 0 ? (
            <EmptyState
              title="No admin sections yet."
              body="When you add an admin section, I list it here so you can open it."
            />
          ) : (
            <Col gap="s">
              {sections.map((section) => (
                <OptionCard
                  key={section.href}
                  title={section.label}
                  description={section.description}
                  href={section.href}
                />
              ))}
            </Col>
          )}
        </Col>
      </ScreenContainer>
    </BigFooterShell>
  );
}
