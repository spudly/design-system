/**
 * Access tokens fixture (#126): rows are view-models — the host
 * pre-formats each row's meta line ("Created … · Last used …"),
 * as the app host does. Prefixes are the tokens' non-secret
 * prefixes.
 */
export const accessTokensFixture = {
  tokens: [
    {
      id: "token-1",
      name: "Claude Desktop",
      prefix: "ecp_9f2ka",
      metaLabel: "Created Oct 2, 2026 · Last used Oct 24, 2026",
    },
    {
      id: "token-2",
      name: "Backup script",
      prefix: "ecp_41mdx",
      metaLabel: "Created Sep 14, 2026 · Never used",
    },
    {
      id: "token-3",
      name: "Old laptop",
      prefix: "ecp_77qpa",
      metaLabel: "Created Jun 30, 2026 · Last used Aug 11, 2026",
      revoked: true,
    },
  ],
  createdSecret: "ecp_example_000000000000000000000000",
};
