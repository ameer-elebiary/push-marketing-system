# Graph Report - push-marketing-system  (2026-09-09)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 1726 nodes · 3555 edges · 159 communities (92 shown, 17 thin omitted)
- Extraction: 80% EXTRACTED · 20% INFERRED · 0% AMBIGUOUS · INFERRED: 727 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `77e5e31b`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 70
- Community 71
- Community 72
- Community 73
- Community 74
- Community 75
- Community 76
- Community 77
- Community 78
- Community 79
- Community 80
- Community 81
- Community 82
- Community 83
- Community 84
- Community 85
- Community 87
- Community 90
- Community 92
- Community 93
- Community 94
- Community 95
- Community 96
- Community 97
- Community 98
- Community 101
- Community 102
- Community 103
- Community 104
- Community 105
- Community 106
- Community 107
- Community 108
- Community 109
- Community 110
- Community 111
- Community 117
- Community 118
- Community 119
- Community 120
- Community 122
- Community 123
- Community 124
- Community 155

## God Nodes (most connected - your core abstractions)
1. `Env` - 30 edges
2. `vitest` - 26 edges
3. `runDueGenerations()` - 23 edges
4. `runDueGenerations()` - 22 edges
5. `auditAsUser()` - 19 edges
6. `AppEnv` - 16 edges
7. `getSettings()` - 16 edges
8. `decideOnPost()` - 16 edges
9. `requireRole()` - 16 edges
10. `requireAuth()` - 16 edges

## Surprising Connections (you probably didn't know these)
- `sweep()` --calls--> `runMediaSweep()`  [EXTRACTED]
  test/media-sweep.test.ts → src/retention/media-sweep.ts
- `runCycle()` --calls--> `runAccountCycleTick()`  [EXTRACTED]
  test/digest-cycle.test.ts → src/digest/cycle.ts
- `headersFor()` --calls--> `securityHeaders`  [EXTRACTED]
  test/security-headers.test.ts → src/mw/security.ts
- `readBudgetThreshold()` --calls--> `isCentsInput()`  [EXTRACTED]
  src/routes/settings.ts → src/approval/budget.ts
- `decideOnBudget()` --calls--> `evaluateCast()`  [EXTRACTED]
  src/routes/campaigns.ts → src/approval/policy.ts

## Import Cycles
- None detected.

## Communities (159 total, 17 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (29): accountMediaPrefix(), buildBenchmark(), buildRegExpStr(), buildStrategy(), castsForBudgets(), clampLimit(), clampLimit2(), compareKey() (+21 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (14): requireAuth(), requirePage(), handlePublishFailure(), jobsForCron(), recordAndAnnouncePublishFailure(), runScheduled(), runScheduledPublish(), applyPlan() (+6 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (46): FAVICON_32_PNG, FAVICON_SVG, ICON_180_PNG, OG_PNG, PUSH_HOLDING_LOGO_PNG, PUSH_HOLDING_LOGO_WHITE_PNG, scrollStats(), JOB (+38 more)

### Community 3 - "Community 3"
Cohesion: 0.15
Nodes (26): PLANS, buildPublicDashboard(), listAudience(), resolveActiveBrand(), listMetrics(), listPosts(), deleteReport(), getReport() (+18 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (38): addFact(), assembleBrainContext(), assembleLearnings(), audienceByPlatform(), bucketByDay(), buildDigest(), buildPublicDashboard(), campaignRoi() (+30 more)

### Community 5 - "Community 5"
Cohesion: 0.11
Nodes (29): approvalProgress(), listMemberEmails(), clearApprovals(), listApprovals(), listApprovalsForPosts(), recordApproval(), addComment(), deleteComment() (+21 more)

### Community 6 - "Community 6"
Cohesion: 0.10
Nodes (28): requirePage(), fromB64(), hashPassword(), timingSafeEqual(), toB64(), verifyPassword(), b64url(), mintResetToken() (+20 more)

### Community 7 - "Community 7"
Cohesion: 0.08
Nodes (29): callClaude(), makeModelFn(), callWorkersAI(), marketingStats(), findVideoUrl(), imageToVideo(), Account, AnthropicMessage (+21 more)

### Community 8 - "Community 8"
Cohesion: 0.14
Nodes (25): extractPosts(), generatePosts(), generateVariations(), markeredListFallback(), extractJsonObject(), firstBalancedJsonArray(), firstBalancedRange(), repurpose() (+17 more)

### Community 9 - "Community 9"
Cohesion: 0.11
Nodes (32): add(), approveBudget(), atLeast(), auditAsUser(), auditBudgetApproved(), auditBudgetSubmitted(), buildWildcardRegExp(), clearEntityApprovals() (+24 more)

### Community 10 - "Community 10"
Cohesion: 0.13
Nodes (23): evaluateBudgetChange(), isCentsInput(), MAX_BUDGET_CENTS, normalizeCents(), countApprovals(), evaluateCast(), hasApproved(), MAX_APPROVALS_REQUIRED (+15 more)

### Community 11 - "Community 11"
Cohesion: 0.14
Nodes (19): MIN_PASSWORD_LENGTH, b64ToBytes(), bytesToB64(), credentialsKeyProblem(), decryptSecret(), encryptSecret(), importKey(), VALID_KEY_BYTES (+11 more)

### Community 12 - "Community 12"
Cohesion: 0.13
Nodes (16): BLUESKY_MAX_GRAPHEMES, blueskyPublish(), graphemeLength(), pdsHost(), uploadBlob(), DISCORD_MAX_CHARS, CONNECTORS, hasConnector() (+8 more)

### Community 13 - "Community 13"
Cohesion: 0.08
Nodes (27): approvalDigestEmail(), approvalTick(), buildApprovalDigest(), classifyMediaKey(), clearCycle(), digestEmail(), drainApprovalDigest(), drainWeeklyDigest() (+19 more)

### Community 14 - "Community 14"
Cohesion: 0.08
Nodes (27): arrayBuffer(), checkOperator(), checkRate(), convertFormDataToBodyData(), createCheckout(), createPortalSession(), destroySession(), findVideoUrl() (+19 more)

### Community 15 - "Community 15"
Cohesion: 0.12
Nodes (25): accounts, audience_stats, audit_log, brand_facts, brands, campaigns, connections, corrections (+17 more)

### Community 16 - "Community 16"
Cohesion: 0.09
Nodes (26): addComment(), approvalProgress(), budgetQueueItems(), canReview(), clearApprovals(), countApprovals(), decideOnPost(), decisionEntryBody() (+18 more)

### Community 17 - "Community 17"
Cohesion: 0.08
Nodes (24): dependencies, hono, devDependencies, @cloudflare/workers-types, typescript, vitest, wrangler, name (+16 more)

### Community 18 - "Community 18"
Cohesion: 0.17
Nodes (19): auditAsUser(), approveBudget(), assignPostToCampaign(), createCampaign(), deleteCampaign(), listCampaigns(), listPendingBudgets(), listPostsInCampaign() (+11 more)

### Community 19 - "Community 19"
Cohesion: 0.15
Nodes (12): rank(), requireRole(), ROLES, createMember(), deleteAccountCascade(), findUserByEmail(), findUserById(), removeMember() (+4 more)

### Community 20 - "Community 20"
Cohesion: 0.16
Nodes (13): hono, requireAuth(), listAudit(), parseMeta(), recordAudit(), safeJsonStringify(), CADENCE_MS, createJob() (+5 more)

### Community 21 - "Community 21"
Cohesion: 0.17
Nodes (14): planLimits(), planFor(), createCheckout(), createPortalSession(), verifyStripeSignature(), findAccountByCustomer(), getAccountBilling(), setAccountPlan() (+6 more)

### Community 22 - "Community 22"
Cohesion: 0.19
Nodes (14): BUILT_BY, CONTACT_EMAIL, JURISDICTION, LEGAL_NAME, PARENT_ACCENT, PARENT_NAME, PARENT_URL, PRODUCT_NAME (+6 more)

### Community 23 - "Community 23"
Cohesion: 0.21
Nodes (17): recordFollowers(), addFact(), createBrand(), deleteBrandCascade(), deleteFact(), FACT_KINDS, getFact(), listBrandImageKeys() (+9 more)

### Community 25 - "Community 25"
Cohesion: 0.11
Nodes (19): applyPlan(), auditAsSystem(), backoffMs(), getAccountBilling(), handlePublishFailure(), listDuePosts(), markPublishedById(), planFor() (+11 more)

### Community 26 - "Community 26"
Cohesion: 0.22
Nodes (15): withinLimit(), currentPeriod(), getUsage(), incrUsage(), assembleBrainContext(), assembleLearnings(), truncate(), getBrandForAccount() (+7 more)

### Community 27 - "Community 27"
Cohesion: 0.25
Nodes (17): as_string(), attr_name(), convert(), emit_attr(), main(), match_paren(), Turn compiled jsxDEV(...) calls back into JSX syntax. The bundle was compiled,…, A JSX text child, or the original JS literal when text would lose data. JSX… (+9 more)

### Community 28 - "Community 28"
Cohesion: 0.15
Nodes (17): analyzeCompetitor(), callClaude(), callWorkersAI(), extractJsonObject(), extractJsonObject2(), extractJsonObject3(), fetchSource(), htmlToText() (+9 more)

### Community 29 - "Community 29"
Cohesion: 0.13
Nodes (17): b64ToBytes(), b64url(), bytesToB64(), decode(), decryptSecret(), encryptSecret(), fromB64(), getConnection() (+9 more)

### Community 30 - "Community 30"
Cohesion: 0.19
Nodes (8): vitest, SLACK_MAX_CHARS, countForPlatform(), limitFor(), limitsForClient(), PLATFORM_LIMITS, PlatformLimit, checkPublishable()

### Community 31 - "Community 31"
Cohesion: 0.18
Nodes (9): auditAsSystem(), classifyMediaKey(), keySet(), logoIndexPopulated(), postsIndexPopulated(), referencedKeys(), runMediaSweep(), sweepOrphanMedia() (+1 more)

### Community 32 - "Community 32"
Cohesion: 0.12
Nodes (16): compilerOptions, allowJs, isolatedModules, jsx, jsxImportSource, lib, module, moduleResolution (+8 more)

### Community 34 - "Community 34"
Cohesion: 0.38
Nodes (14): formatCents(), atLeast(), listMembers(), notify(), notifyBudgetApprovalNeeded(), notifyBudgetDecision(), notifyBudgetSubmitted(), shortName() (+6 more)

### Community 35 - "Community 35"
Cohesion: 0.23
Nodes (10): getCampaign(), preparePost(), applyUtm(), campaignSlug(), splitTrailingPunctuation(), tagUrl(), UTM_KEYS, UtmOptions (+2 more)

### Community 36 - "Community 36"
Cohesion: 0.13
Nodes (13): BRAND_CSS, brandVars(), PublicDashboardPageProps, BenchmarkBodyProps, BodyProps, BulletsProps, CompetitorBodyProps, MarketBodyProps (+5 more)

### Community 37 - "Community 37"
Cohesion: 0.14
Nodes (15): buildAllMatchers(), #buildMatcher(), buildMatcherFromPreprocessedRoutes(), buildRegExp(), clearWildcardRegExpCache(), extractPosts(), firstBalancedJsonArray(), generatePosts() (+7 more)

### Community 38 - "Community 38"
Cohesion: 0.21
Nodes (9): listAccountsWithOwnerPage(), APPROVAL_CYCLE_KEY, clearCycle(), readCycle(), runAccountCycleTick(), writeCycle(), accounts(), fakeDb() (+1 more)

### Community 39 - "Community 39"
Cohesion: 0.18
Nodes (4): getApprovalPolicy(), getBranding(), getBudgetThreshold(), getSettings()

### Community 40 - "Community 40"
Cohesion: 0.32
Nodes (12): brandPalette(), clamp255(), contrastRatio(), hslToRgb(), hue2rgb(), inkFor(), luminance(), normalizeBrandHex() (+4 more)

### Community 42 - "Community 42"
Cohesion: 0.29
Nodes (11): listApprovalDigestOptOuts(), listPendingReview(), approvalDigestEmail(), approvalTick(), buildApprovalDigest(), drainApprovalDigest(), escapeHtml3(), humanWait() (+3 more)

### Community 43 - "Community 43"
Cohesion: 0.37
Nodes (10): fail(), ok(), VERIFIABLE, verifyBluesky(), verifyConnection(), verifyDiscord(), verifyMastodon(), VerifyResult (+2 more)

### Community 44 - "Community 44"
Cohesion: 0.36
Nodes (12): brandPalette(), clamp255(), contrastRatio(), hslToRgb(), hue2rgb(), inkFor(), luminance(), normalizeBrandHex() (+4 more)

### Community 45 - "Community 45"
Cohesion: 0.17
Nodes (10): DESIGN_CSS, PageHeadProps, PanelProps, SecNavProps, SectionProps, SkeletonRowsProps, TopNavProps, UI_JS (+2 more)

### Community 46 - "Community 46"
Cohesion: 0.24
Nodes (12): blank_noncode(), _is_regex_start(), main(), Rebuild a TypeScript source tree from the deployed esbuild bundle. The bundle…, Blank comments and string bodies, keeping length and newlines. Regex passes…, Undo esbuild's collision renaming: form2 -> form, title2 -> title. Flattening…, Return the index just past the regex literal opening at k., Remove esbuild's __name(fn, "fn") instrumentation, both forms. Applied to a… (+4 more)

### Community 48 - "Community 48"
Cohesion: 0.24
Nodes (12): brandPalette(), clamp255(), contrastRatio(), hslToRgb(), hue2rgb(), inkFor(), luminance(), normalizeBrandHex() (+4 more)

### Community 49 - "Community 49"
Cohesion: 0.20
Nodes (12): captureError(), onAppError(), persist(), postWebhook(), recordHeartbeat(), runCronJob(), runScheduled(), sanitizeError() (+4 more)

### Community 51 - "Community 51"
Cohesion: 0.27
Nodes (11): approvalEmail(), deliverReset(), escapeHtml(), getReset(), inviteEmail(), notifyDecision(), passwordResetEmail(), rejectionEmail() (+3 more)

### Community 52 - "Community 52"
Cohesion: 0.36
Nodes (7): b64ToBytes(), DEFAULT_GEMINI_IMAGE_MODEL, extractImageBase64(), generateImageGemini(), generateImage(), makeImageFn(), PNG_B64

### Community 53 - "Community 53"
Cohesion: 0.31
Nodes (7): clampLimit(), getNotifyPrefs(), listNotifications(), markAllRead(), markRead(), setApprovalDigestPref(), unreadCount()

### Community 54 - "Community 54"
Cohesion: 0.35
Nodes (9): onAppError(), captureError(), persist(), postWebhook(), sanitizeStack(), stripControlKeepNewlines(), truncate2(), recordHeartbeat() (+1 more)

### Community 55 - "Community 55"
Cohesion: 0.31
Nodes (8): isMastodonInstance(), MASTODON_MAX_CHARS, mastodonPublish(), originOf(), sleep(), uploadMedia(), creds, IMG

### Community 56 - "Community 56"
Cohesion: 0.18
Nodes (10): PageHead, Panel, SecNav, Section, Skeleton, SkeletonRows, TopNav, ConsentBanner (+2 more)

### Community 57 - "Community 57"
Cohesion: 0.20
Nodes (8): extractImages(), generate(), key, model, n, outDir, promptFile, refs

### Community 58 - "Community 58"
Cohesion: 0.40
Nodes (9): discordPublish(), fileNameFor(), isDiscordWebhook(), isHttpsUrl(), isSlackWebhook(), postMultipart(), postWebhook(), slackPublish() (+1 more)

### Community 59 - "Community 59"
Cohesion: 0.42
Nodes (8): approvalDigestEmail(), approvalTick(), buildApprovalDigest(), drainApprovalDigest(), escapeHtml3(), humanWait(), runApprovalDigest(), snippet2()

### Community 60 - "Community 60"
Cohesion: 0.28
Nodes (7): #addRoute(), basePath(), #clone(), constructor(), method(), mount(), route()

### Community 61 - "Community 61"
Cohesion: 0.47
Nodes (7): recordPublishFailure(), backoffMs(), MAX_PUBLISH_ATTEMPTS, redactKnown(), sanitizeError(), scrubSecrets(), shouldAbandon()

### Community 62 - "Community 62"
Cohesion: 0.28
Nodes (5): assembleAccountExport(), ExportPolicy, SCHEMA, schemaTables(), secretColumns()

### Community 64 - "Community 64"
Cohesion: 0.57
Nodes (7): approvalEmail(), escapeHtml(), inviteEmail(), passwordResetEmail(), rejectionEmail(), welcomeEmail(), wrap()

### Community 65 - "Community 65"
Cohesion: 0.46
Nodes (7): classifyMediaKey(), keySet(), logoIndexPopulated(), postsIndexPopulated(), referencedKeys(), runMediaSweep(), sweepOrphanMedia()

### Community 66 - "Community 66"
Cohesion: 0.57
Nodes (7): approvalEmail(), escapeHtml(), inviteEmail(), passwordResetEmail(), rejectionEmail(), welcomeEmail(), wrap()

### Community 67 - "Community 67"
Cohesion: 0.29
Nodes (5): annotate_params(), _match_paren(), Thread Env/AppEnv through the reconstructed sources. Types were erased by the…, Index just past the `)` matching the `(` at i, skipping strings., Rewrite a bare `env` parameter to `env: Env`, in parameter lists only.

### Community 68 - "Community 68"
Cohesion: 0.43
Nodes (5): RFC-9116, securityHeaders, securityTxt(), ctx(), headersFor()

### Community 70 - "Community 70"
Cohesion: 0.52
Nodes (6): buildDigest(), digestEmail(), drainWeeklyDigest(), escapeHtml2(), runWeeklyDigest(), weeklyTick()

### Community 71 - "Community 71"
Cohesion: 0.48
Nodes (5): notifyApprovalNeeded(), notifyComment(), notifyDecision(), notifySubmitted(), snippet()

### Community 72 - "Community 72"
Cohesion: 0.57
Nodes (6): captureError(), persist(), postWebhook(), sanitizeStack(), stripControlKeepNewlines(), truncate2()

### Community 73 - "Community 73"
Cohesion: 0.60
Nodes (5): extractPosts(), firstBalancedJsonArray(), generatePosts(), generateVariations(), markeredListFallback()

### Community 74 - "Community 74"
Cohesion: 0.60
Nodes (5): approvalProgress(), countApprovals(), evaluateCast(), hasApproved(), normalizePolicy()

### Community 75 - "Community 75"
Cohesion: 0.60
Nodes (5): fromB64(), hashPassword(), timingSafeEqual(), toB64(), verifyPassword()

### Community 76 - "Community 76"
Cohesion: 0.53
Nodes (4): b64url(), mintResetToken(), resetTokenMatches(), sha256Hex()

### Community 77 - "Community 77"
Cohesion: 0.60
Nodes (5): extractJsonObject(), htmlToText(), importBrandFromUrl(), sanitizeProposal(), validateUrl()

### Community 78 - "Community 78"
Cohesion: 0.67
Nodes (5): b64ToBytes(), bytesToB64(), decryptSecret(), encryptSecret(), importKey()

### Community 80 - "Community 80"
Cohesion: 0.60
Nodes (5): bucketByDay(), clampDays(), summarize(), summarizeByGroup(), summarizeByPost()

### Community 81 - "Community 81"
Cohesion: 0.60
Nodes (5): extractJsonObject3(), fetchSource(), marketFromSources(), sanitize2(), synthesizeMarket()

### Community 82 - "Community 82"
Cohesion: 0.53
Nodes (5): accountMediaPrefix(), deleteMediaKeys(), ownsMediaKey(), sweepAccountMedia(), forgetPostImage()

### Community 83 - "Community 83"
Cohesion: 0.40
Nodes (6): pruneNotifications(), drainWeeklyDigest(), runWeeklyDigest(), weeklyTick(), jobsForCron(), runScheduled()

### Community 84 - "Community 84"
Cohesion: 0.33
Nodes (6): listDuePosts(), markPublishedById(), handlePublishFailure(), recordAndAnnouncePublishFailure(), runScheduledPublish(), loadPostMedia()

### Community 85 - "Community 85"
Cohesion: 0.60
Nodes (3): evaluateBudgetChange(), formatCents(), normalizeCents()

### Community 87 - "Community 87"
Cohesion: 0.60
Nodes (4): listAudit(), parseMeta(), recordAudit(), safeJsonStringify()

### Community 90 - "Community 90"
Cohesion: 0.70
Nodes (4): accountMediaPrefix(), deleteMediaKeys(), ownsMediaKey(), sweepAccountMedia()

### Community 93 - "Community 93"
Cohesion: 0.70
Nodes (4): clearCycle(), readCycle(), runAccountCycleTick(), writeCycle()

### Community 94 - "Community 94"
Cohesion: 0.70
Nodes (4): notifyBudgetApprovalNeeded(), notifyBudgetDecision(), notifyBudgetSubmitted(), shortName()

### Community 96 - "Community 96"
Cohesion: 0.60
Nodes (4): CRON_JOBS, readHeartbeat(), clampLimit2(), systemHealth()

### Community 97 - "Community 97"
Cohesion: 0.50
Nodes (4): Replace the product-name literal with the PRODUCT_NAME constant. A regex cannot…, (start, end, quote) for every string/template literal, skipping comments., rewrite(), string_spans()

### Community 98 - "Community 98"
Cohesion: 0.83
Nodes (3): atLeast(), rank(), requireRole()

### Community 103 - "Community 103"
Cohesion: 0.83
Nodes (3): checkRate(), rateLimit(), rateLimited()

### Community 105 - "Community 105"
Cohesion: 0.83
Nodes (3): buildBenchmark(), extractJsonObject5(), sanitizeBenchmark()

### Community 106 - "Community 106"
Cohesion: 0.83
Nodes (3): analyzeCompetitor(), extractJsonObject2(), sanitize()

### Community 107 - "Community 107"
Cohesion: 0.83
Nodes (3): extractJsonObject4(), generatePersonas(), sanitizePersonas()

### Community 108 - "Community 108"
Cohesion: 0.83
Nodes (3): buildStrategy(), extractJsonObject6(), sanitize3()

### Community 109 - "Community 109"
Cohesion: 0.67
Nodes (4): #getAllDecodedParams(), #getDecodedParam(), #getParamValue(), param()

### Community 111 - "Community 111"
Cohesion: 0.67
Nodes (3): chunks(), norm(), Compare the rebuilt bundle against the deployed one, module by module. Both are…

## Knowledge Gaps
- **180 isolated node(s):** `PostMedia`, `FooterProps`, `LegalDocProps`, `PhProps`, `PlatformLimit` (+175 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 577 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `Community 30` to `Community 3`, `Community 6`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 17`, `Community 19`, `Community 22`, `Community 31`, `Community 35`, `Community 38`, `Community 43`, `Community 52`, `Community 55`, `Community 61`, `Community 62`, `Community 68`, `Community 110`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Why does `hono` connect `Community 20` to `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 10`, `Community 11`, `Community 17`, `Community 18`, `Community 19`, `Community 21`, `Community 53`, `Community 23`?**
  _High betweenness centrality (0.006) - this node is a cross-community bridge._
- **Why does `Env` connect `Community 21` to `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 11`, `Community 12`, `Community 18`, `Community 23`, `Community 26`, `Community 30`, `Community 31`, `Community 34`, `Community 35`, `Community 38`, `Community 42`, `Community 52`, `Community 54`, `Community 96`?**
  _High betweenness centrality (0.004) - this node is a cross-community bridge._
- **What connects `PostMedia`, `FooterProps`, `LegalDocProps` to the rest of the system?**
  _180 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.016666666666666666 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.04846938775510204 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._