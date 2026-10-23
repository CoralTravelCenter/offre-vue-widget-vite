# Graph Report - offre-vue-widget-vite  (2026-10-19)

## Corpus Check
- 233 files · ~54,360 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .scss 24, .css 3, (none) 1)

## Summary
- 1169 nodes · 2855 edges · 69 communities (64 shown, 5 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 55 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- B2C Hotel Directory
- Widget Host Runtime
- Product Cache State
- Fixed Element Directive
- Search Criteria Models
- Stable Value Utilities
- Product Query Runtime
- Control Select Components
- Map Location Runtime
- Widget Payload Normalization
- Offer Pricing Text
- Button Components
- Guest Age Controls
- Brand and Root UI
- B2C API Types
- Architecture and Refactoring
- Region Tab Navigation
- UI Utility Components
- Search Domain Types
- Select Components
- Tabs and Separators
- UI Component Configuration
- Widget App Bootstrap
- Performance and Visibility
- Offer Map Models
- Offer Product Mapping
- Widget Controller Contract
- Session and Pagination
- Offer Card Styling
- API Client Runtime
- Guest Search State
- Application TypeScript Config
- Popover Components
- Package Metadata
- Runtime Dependencies
- Development Dependencies
- Scroll and Pagination UI
- Cashback Presentation
- Product Batch Aggregation
- Public Icon Sprite
- Map Selection State
- Node TypeScript Config
- Vite Monkey Build
- Popover Primitives
- Skeleton Components
- Offer Term Icons
- Coral Bonus Domain
- Map Sidebar Search
- Map Marker Component
- Offer Card Layout
- Offer Term Formatting
- Package Scripts
- Browser Test Infrastructure
- Badge Components
- Root TypeScript Config
- View Mode Switch
- Product Data State
- Coral Family Branding
- Elite Map Marker
- Family Map Marker
- Offer Card Tests
- Guest Stepper Component
- Package Overrides
- Vite Favicon
- Default Map Marker
- Cashback Banner UI
- API Runtime Validation
- Map Delivery Strategy
- Workspace Build Policy

## God Nodes (most connected - your core abstractions)
1. `vue` - 100 edges
2. `vitest` - 54 edges
3. `NormalizedOffreWidgetOptions` - 39 edges
4. `reka-ui` - 33 edges
5. `@vueuse/core` - 28 edges
6. `cn()` - 27 edges
7. `OffreHotelRuntimeEntry` - 24 edges
8. `B2CProduct` - 22 edges
9. `useOffreFiltersQueryState()` - 22 edges
10. `normalizeWidgetOptions()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Runtime-валидация B2C API` --semantically_similar_to--> `Риск отсутствия runtime-валидации API`  [INFERRED] [semantically similar]
  FRONTEND_REFACTORING_PLAN.md → PROJECT_ANALYSIS.md
- `Разделение map/list delivery` --semantically_similar_to--> `Стоимость статического map bundle`  [INFERRED] [semantically similar]
  FRONTEND_REFACTORING_PLAN.md → PROJECT_ANALYSIS.md
- `IIFE embed contract` --semantically_similar_to--> `Embed/runtime boundary`  [INFERRED] [semantically similar]
  README.md → PROJECT_GRAPH.md
- `Изоляция embed-виджета` --shares_data_with--> `Host CSS sentinel`  [INFERRED]
  FRONTEND_REFACTORING_PLAN.md → smoke/index.html
- `Управляемый lifecycle запросов` --conceptually_related_to--> `Products lifecycle`  [INFERRED]
  FRONTEND_REFACTORING_PLAN.md → PROJECT_GRAPH.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Архитектурные слои Offre Widget** — project_graph_embed_runtime_boundary, project_graph_composition_root, project_graph_feature_domain_layer, readme_iife_embed_contract [EXTRACTED 1.00]
- **Проверяемые границы frontend-рефакторинга** — frontend_refactoring_plan_embed_isolation, frontend_refactoring_plan_request_lifecycle, frontend_refactoring_plan_api_boundary, frontend_refactoring_plan_widget_controller, frontend_refactoring_plan_map_delivery_split [EXTRACTED 1.00]
- **Компоненты browser smoke fixture** — smoke_index_browser_smoke_host, smoke_index_host_css_sentinel, smoke_index_widget_payload_fixture, smoke_index_viewport_activation_fixture [EXTRACTED 1.00]
- **Coral Family Club visual identity** — src_offre_assets_coral_family_club_shield_asset, src_offre_assets_coral_family_club_shield_wordmark, src_offre_assets_coral_family_club_shield_brand_palette, src_offre_assets_coral_family_club_shield_light_blue_background, src_offre_assets_coral_family_club_shield_multicolor_typography [EXTRACTED 1.00]

## Communities (69 total, 5 thin omitted)

### Community 0 - "B2C Hotel Directory"
Cohesion: 0.07
Nodes (61): dayjs, src_offre_api_b2chotelsinforesult, src_offre_api_b2clistdeparturelocationsresult, src_offre_api_b2clocationdirectory, listDepartureLocations(), listHotelsInfo(), B2CHotelsInfoResult, B2CLocationDirectory (+53 more)

### Community 1 - "Widget Host Runtime"
Cohesion: 0.07
Nodes (43): MountedOffreWidget, mountOffreWidget(), getDevOffrePayload(), ImportMetaEnv, Window, bootstrapMonkeyWidget(), ensureMonkeyRoot(), ensureTestScreen() (+35 more)

### Community 2 - "Product Cache State"
Cohesion: 0.11
Nodes (32): B2CProduct, resolveOfferListEntryKey(), resolveOfferListHotelId(), useOffreOffersListState(), useOffreProductsBackfillState(), createOffreProductsCacheBaseState(), createHotelIdSet(), createOffreProductsCacheRefs() (+24 more)

### Community 3 - "Fixed Element Directive"
Cohesion: 0.11
Nodes (36): applyBoundaryBottomStyles(), applyFixed(), applyFixedStyles(), bindListeners(), collectScrollTargets(), computeState(), dispatchState(), ensurePlaceholder() (+28 more)

### Community 4 - "Search Criteria Models"
Cohesion: 0.09
Nodes (28): @tanstack/query-persist-client-core, runConcurrentSettledTasks(), worker(), runConcurrentTasks(), src_offre_api_b2cadditionalfilter, src_offre_api_b2chotelsearchcriterias, src_offre_api_b2cproducthotel, hotelPriceSearchList() (+20 more)

### Community 5 - "Stable Value Utilities"
Cohesion: 0.13
Nodes (20): isPlainObject(), normalizeValue(), stableStringify(), resolveIsMvMode(), useOffreWidgetLayoutState(), canUseSessionStorage(), isOffreViewMode(), paginateProducts() (+12 more)

### Community 6 - "Product Query Runtime"
Cohesion: 0.15
Nodes (23): classifyB2CApiFailure(), packagePriceSearchList(), src_offre_api_offreproductsbatchresult, OffreProductsBatchResult, createHotel(), createQueryState(), mocks, ProductsCacheContextParams (+15 more)

### Community 7 - "Control Select Components"
Cohesion: 0.09
Nodes (25): src_components_ui_select_index_select, src_components_ui_select_index_selectcontent, src_components_ui_select_index_selectitem, src_components_ui_select_index_selecttrigger, src_components_ui_select_index_selectvalue, buildDepartureTriggerLabel(), modelValue, normalizedOptions (+17 more)

### Community 8 - "Map Location Runtime"
Cohesion: 0.08
Nodes (23): vue-yandex-maps, Props, {
	activeHotelId,
	activeMapPoint,
	handleMarkerToggle,
	closeOverlay,
	selectPoint
}, clusterer, hotelSearchQuery, lastAutoLocationKey, map, mapInitError (+15 more)

### Community 9 - "Widget Payload Normalization"
Cohesion: 0.21
Nodes (20): normalizeRuntimeWidgetPayload(), normalizeWidgetHotelDescriptor(), normalizeWidgetHotels(), DEFAULT_NIGHTS, DEFAULT_TIMEFRAME, normalizeGroupBy(), normalizeNights(), normalizePricing() (+12 more)

### Community 10 - "Offer Pricing Text"
Cohesion: 0.13
Nodes (25): src_offre_api_b2chotelimage, src_offre_api_b2cofferroompassenger, useOffreOfferPricing(), pluralizeRussianByCount(), RussianPluralForms, useOffreRussianNumerals(), formatAdultsCountLabel(), formatChildAgeLabel() (+17 more)

### Community 11 - "Button Components"
Cohesion: 0.11
Nodes (18): Props, ButtonVariants, delegatedProps, props, delegatedProps, forwarded, props, delegatedProps (+10 more)

### Community 12 - "Guest Age Controls"
Cohesion: 0.08
Nodes (16): src_components_ui_separator_index_separator, activeChildAgeGridIndex, appliedAdultsCount, appliedChildrenAges, applyDraft(), canReset, CHILD_AGE_OPTIONS, draftAdultsCount (+8 more)

### Community 13 - "Brand and Root UI"
Cohesion: 0.13
Nodes (17): coralBrand, brandRegistry, getBrowserHostname(), isSupportedBrandKey(), resolveBrandDefinition(), resolveBrandKeyByHostname(), themeClasses, sunmarBrand (+9 more)

### Community 14 - "B2C API Types"
Cohesion: 0.09
Nodes (24): B2CAdditionalFilterValue, B2CApiFailureKind, B2CApiMeta, B2CHotelCategoryReference, B2CHotelCoordinates, B2CHotelImage, B2CHotelImageSize, B2CHotelLocation (+16 more)

### Community 15 - "Architecture and Refactoring"
Cohesion: 0.11
Nodes (24): Изоляция embed-виджета, Последовательный рефакторинг без большого rewrite, План frontend-рефакторинга Offre Widget, Управляемый lifecycle запросов, Widget controller boundary, Frontend performance measurement, PriceSearchList как основной bottleneck, Аудит проекта Offre Widget (+16 more)

### Community 16 - "Region Tab Navigation"
Cohesion: 0.10
Nodes (18): src_components_ui_tabs_index_tabs, src_components_ui_tabs_index_tabslist, src_components_ui_tabs_index_tabstrigger, availableTabIds, hasInitialScrollSync, modelValue, Props, rootRef (+10 more)

### Community 17 - "UI Utility Components"
Cohesion: 0.14
Nodes (15): vue, delegatedProps, emits, forwarded, props, delegatedProps, props, delegatedProps (+7 more)

### Community 18 - "Search Domain Types"
Cohesion: 0.25
Nodes (14): src_offre_api_b2carrivallocationcriteria, src_offre_api_b2chotelinfo, src_offre_api_b2cpricesearchcriterias, B2CArrivalLocationCriteria, B2CHotelInfo, B2CPriceSearchCriterias, buildOffreProductQueries(), HOTEL_COMMON_SEARCH_CRITERIAS (+6 more)

### Community 19 - "Select Components"
Cohesion: 0.13
Nodes (13): reka-ui, emits, forwarded, props, props, delegatedProps, forwardedProps, props (+5 more)

### Community 20 - "Tabs and Separators"
Cohesion: 0.12
Nodes (14): @vueuse/core, delegatedProps, props, delegatedProps, emits, forwarded, props, delegatedProps (+6 more)

### Community 21 - "UI Component Configuration"
Cohesion: 0.11
Nodes (18): aliases, components, lib, ui, utils, font, iconLibrary, registries (+10 more)

### Community 22 - "Widget App Bootstrap"
Cohesion: 0.20
Nodes (13): @tanstack/vue-query, applyBrandTheme(), createOffreWidgetApp(), CreateOffreWidgetAppParams, CreateOffreWidgetAppResult, createFallbackWidgetInstanceId(), createWidgetInstanceId(), createWidgetQueryClient() (+5 more)

### Community 23 - "Performance and Visibility"
Cohesion: 0.17
Nodes (11): markOffrePerformance(), OFFRE_PERFORMANCE_MARKS, OffrePerformanceMark, emit, handleImageLoaded(), { normalizedProducts }, props, IntersectionCallback (+3 more)

### Community 24 - "Offer Map Models"
Cohesion: 0.23
Nodes (14): src_offre_api_b2coffer, src_offre_api_b2cproduct, B2COffer, createProduct(), createState(), hotelOfferMocks, useCoralBonus(), OffreOfferCardHotelCategory (+6 more)

### Community 25 - "Offer Product Mapping"
Cohesion: 0.25
Nodes (14): src_offre_api_b2cpricesearchreference, B2CPriceSearchReference, createState(), useOffreMapViewState(), buildBaseMapPoints(), buildHotelIdSet(), buildPointsByHotelId(), getMapReferenceValue() (+6 more)

### Community 26 - "Widget Controller Contract"
Cohesion: 0.20
Nodes (15): mocks, mountRoot(), OffreWidgetControllerParams, NormalizedOffreWidgetOptions, NormalizedWidgetHotelDescriptor, WidgetFixedTimeframeOption, WidgetGroupBy, WidgetHotelDescriptor (+7 more)

### Community 27 - "Session and Pagination"
Cohesion: 0.20
Nodes (9): vitest, listMocks, mountedApps, useOffreLoadMoreState(), useOffreRegionPagingState(), useOffreWidgetController(), OffreWidgetSessionStateParams, useOffreWidgetSessionState() (+1 more)

### Community 28 - "Offer Card Styling"
Cohesion: 0.12
Nodes (12): src_components_ui_badge_index_badge, src_offre_assets_coral_family_club_shield, {
	cashbackInfo,
	currentPriceLabel,
	discountPercent,
	hasFamilyClub,
	hasOfferHref,
	hotelCategoryName,
	hotelName,
	hotelOfferLoading,
	hotelStarCount,
	hotelUsps,
	imageUrl,
	isEliteHotel,
	isExclusive,
	isRecommended,
	locationLabel,
	offerHref,
	oldPriceLabel,
	priceSuffix,
	starItems,
	terms
}, emit, handleImageLoad(), hasLabels, hasUsps, imageFailed (+4 more)

### Community 29 - "API Client Runtime"
Cohesion: 0.16
Nodes (16): B2C_ENDPOINTS, B2CApiEndpoint, consultB2CApi(), createAbortReason(), createRequestSignal(), getNow(), HttpMethod, logOffreApiDebug() (+8 more)

### Community 30 - "Guest Search State"
Cohesion: 0.29
Nodes (13): setup(), buildSelectedRoomCriterias(), canUseSessionStorage(), isPersistedGuestsState(), normalizeGuestsState(), OffreWidgetGuestsState, readPersistedGuestsState(), resolveGuestsStorageKey() (+5 more)

### Community 31 - "Application TypeScript Config"
Cohesion: 0.11
Nodes (17): compilerOptions, baseUrl, isolatedModules, jsx, lib, module, moduleResolution, noEmit (+9 more)

### Community 32 - "Popover Components"
Cohesion: 0.14
Nodes (13): delegatedProps, emits, forwarded, portalTarget, props, src_components_ui_select_index_selectscrolldownbutton, src_components_ui_select_index_selectscrollupbutton, delegatedProps (+5 more)

### Community 33 - "Package Metadata"
Cohesion: 0.13
Nodes (13): name, private, type, version, clsx, jsdom, sass-embedded, tailwind-merge (+5 more)

### Community 34 - "Runtime Dependencies"
Cohesion: 0.15
Nodes (13): dependencies, class-variance-authority, clsx, dayjs, lucide-vue-next, reka-ui, tailwind-merge, @tailwindcss/vite (+5 more)

### Community 35 - "Development Dependencies"
Cohesion: 0.15
Nodes (13): devDependencies, jsdom, @playwright/test, sass-embedded, tailwindcss, terser, @types/node, typescript (+5 more)

### Community 36 - "Scroll and Pagination UI"
Cohesion: 0.17
Nodes (9): lucide-vue-next, delegatedProps, props, delegatedProps, forwardedProps, props, delegatedProps, forwardedProps (+1 more)

### Community 37 - "Cashback Presentation"
Cohesion: 0.21
Nodes (8): src_components_ui_popover_index_popover, src_components_ui_popover_index_popovercontent, src_components_ui_popover_index_popovertrigger, isCashbackPopoverOpen, Props, modelValue, Props, CoralBonusInfo

### Community 38 - "Product Batch Aggregation"
Cohesion: 0.35
Nodes (10): src_offre_api_b2cpricesearchresult, aggregateProductsBatch(), dedupeProductsByHotelId(), getPriceSearchProducts(), isPlainObject(), mergeReference(), resolveProductPrice(), resolveProductsRequestState() (+2 more)

### Community 39 - "Public Icon Sprite"
Cohesion: 0.33
Nodes (11): Bluesky butterfly logo icon, Community engagement, Developer resources, Discord mascot logo icon, Documentation and source code icon, GitHub Octocat logo icon, Navigation iconography, User profile with star icon (+3 more)

### Community 40 - "Map Selection State"
Cohesion: 0.27
Nodes (6): useOffreMapSelection(), focusPoint(), handleMarkerToggle(), openPopupForHotel(), selectPoint(), OffreMapSearchPoint

### Community 41 - "Node TypeScript Config"
Cohesion: 0.20
Nodes (9): compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, strict, target, types (+1 more)

### Community 42 - "Vite Monkey Build"
Cohesion: 0.22
Nodes (7): ref_node_url, @tailwindcss/vite, vite, vite-plugin-monkey, @vitejs/plugin-vue, monkeyEntry, widgetEntry

### Community 43 - "Popover Primitives"
Cohesion: 0.22
Nodes (5): emits, forwarded, props, props, props

### Community 44 - "Skeleton Components"
Cohesion: 0.28
Nodes (4): src_components_ui_skeleton_index_skeleton, itemWidths, Props, Props

### Community 45 - "Offer Term Icons"
Cohesion: 0.22
Nodes (4): Props, termIconByKey, termIconClassByKey, OffreOfferCardTermIcon

### Community 46 - "Coral Bonus Domain"
Cohesion: 0.28
Nodes (8): calculateCoralBonus(), CoralBonusCalcPayload, CoralBonusCalculator, CoralBonusCalculatorResult, CoralBonusPromo, formatBonusCurrency(), loadCoralBonusCalculator(), Window

### Community 47 - "Map Sidebar Search"
Cohesion: 0.32
Nodes (6): src_components_ui_scroll_area_index_scrollarea, emit, emitSearchQuery, handleSearchInput(), localSearchQuery, Props

### Community 48 - "Map Marker Component"
Cohesion: 0.25
Nodes (7): src_offre_components_results_icons_map_marker_default, src_offre_components_results_icons_map_marker_elite, src_offre_components_results_icons_map_marker_family, hasPriceLabel, markerIconSrc, Props, showPriceSkeleton

### Community 50 - "Offer Term Formatting"
Cohesion: 0.43
Nodes (6): OffreOfferCardReferenceValue, useOffreOfferTerms(), formatOfferDate(), pluralizeNights(), getReferenceRecord(), getReferenceValue()

### Community 51 - "Package Scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev:monkey, test, test:browser, typecheck

### Community 52 - "Browser Test Infrastructure"
Cohesion: 0.40
Nodes (4): @playwright/test, apiResponse(), mockB2CApi(), Window

### Community 53 - "Badge Components"
Cohesion: 0.40
Nodes (4): class-variance-authority, delegatedProps, props, BadgeVariants

### Community 54 - "Root TypeScript Config"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 55 - "View Mode Switch"
Cohesion: 0.40
Nodes (3): src_components_ui_button_index_button, isListMode, modelValue

### Community 56 - "Product Data State"
Cohesion: 0.50
Nodes (3): src_offre_api_b2clocation, mocks, useOffreProductsDataState()

### Community 57 - "Coral Family Branding"
Cohesion: 0.60
Nodes (5): Coral Family Club shield asset, Coral Family Club brand palette, Light blue badge background, Blue yellow red typography, Coral Family Club wordmark

### Community 58 - "Elite Map Marker"
Cohesion: 0.60
Nodes (5): High-contrast map marker styling, Geographic result location, Black map pin with circular center, Elite or premium result, Search results map

### Community 59 - "Family Map Marker"
Cohesion: 0.60
Nodes (5): Geographic result location, Pink-to-gold gradient map pin with circular center, Family result category, Search results map, Warm pink and gold category styling

### Community 60 - "Offer Card Tests"
Cohesion: 0.40
Nodes (3): hotelOfferMocks, mountedApps, searchOptions

### Community 61 - "Guest Stepper Component"
Cohesion: 0.60
Nodes (4): decrement(), emit, increment(), Props

### Community 62 - "Package Overrides"
Cohesion: 0.50
Nodes (4): postcss-url>minimatch, ws, pnpm, overrides

### Community 63 - "Vite Favicon"
Cohesion: 0.67
Nodes (4): Energy and speed symbolism, Stylized lightning bolt, Purple and blue luminous gradient, Favicon SVG asset

### Community 64 - "Default Map Marker"
Cohesion: 0.50
Nodes (4): Circular marker center, Geographic location, Blue location pin, Default map marker SVG asset

## Knowledge Gaps
- **343 isolated node(s):** `$schema`, `style`, `font`, `typescript`, `config` (+338 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 442 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vue` connect `UI Utility Components` to `B2C Hotel Directory`, `Product Cache State`, `Fixed Element Directive`, `Search Criteria Models`, `Stable Value Utilities`, `Product Query Runtime`, `Control Select Components`, `Map Location Runtime`, `Offer Pricing Text`, `Button Components`, `Guest Age Controls`, `Brand and Root UI`, `Region Tab Navigation`, `Select Components`, `Tabs and Separators`, `Widget App Bootstrap`, `Performance and Visibility`, `Offer Map Models`, `Offer Product Mapping`, `Widget Controller Contract`, `Session and Pagination`, `Offer Card Styling`, `Guest Search State`, `Popover Components`, `Package Metadata`, `Scroll and Pagination UI`, `Cashback Presentation`, `Map Selection State`, `Skeleton Components`, `Offer Term Icons`, `Map Sidebar Search`, `Map Marker Component`, `Offer Term Formatting`, `Badge Components`, `View Mode Switch`, `Product Data State`, `Offer Card Tests`?**
  _High betweenness centrality (0.372) - this node is a cross-community bridge._
- **Why does `vitest` connect `Session and Pagination` to `B2C Hotel Directory`, `Widget Host Runtime`, `Product Cache State`, `Fixed Element Directive`, `Search Criteria Models`, `Stable Value Utilities`, `Product Query Runtime`, `Map Location Runtime`, `Widget Payload Normalization`, `Brand and Root UI`, `Search Domain Types`, `Widget App Bootstrap`, `Performance and Visibility`, `Offer Map Models`, `Offer Product Mapping`, `Widget Controller Contract`, `Guest Search State`, `Package Metadata`, `Product Batch Aggregation`, `Map Selection State`, `Vite Monkey Build`, `Product Data State`, `Offer Card Tests`?**
  _High betweenness centrality (0.068) - this node is a cross-community bridge._
- **Why does `reka-ui` connect `Select Components` to `Popover Components`, `Package Metadata`, `Scroll and Pagination UI`, `Button Components`, `Popover Primitives`, `UI Utility Components`, `Tabs and Separators`, `Badge Components`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `font` to the rest of the system?**
  _343 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `B2C Hotel Directory` be split into smaller, more focused modules?**
  _Cohesion score 0.06801093643198906 - nodes in this community are weakly interconnected._
- **Should `Widget Host Runtime` be split into smaller, more focused modules?**
  _Cohesion score 0.07039187227866474 - nodes in this community are weakly interconnected._
- **Should `Product Cache State` be split into smaller, more focused modules?**
  _Cohesion score 0.10745098039215686 - nodes in this community are weakly interconnected._