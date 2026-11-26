# Graph Report - offre-vue-widget-vite  (2026-11-26)

## Corpus Check
- 205 files · ~46,888 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1089 nodes · 2479 edges · 75 communities (67 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 33 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0e7637e2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- useOffreFiltersQueryState.helpers.ts
- entry.ts
- useOffreProductsCacheState.ts
- fixed-directive.ts
- query.ts
- useOffreWidgetController.ts
- OffreHotelRuntimeEntry
- OffreControlSelect.vue
- OffreMapView.vue
- payload.ts
- product-offer.ts
- button/index.ts
- OffreOfferGuestsControl.vue
- OffreWidgetRoot.vue
- api-types.ts
- Архитектурный граф Offre Widget
- RegionTabsNav.vue
- ScrollArea.vue
- search-criterias-builder.ts
- select/index.ts
- create-offre-widget-app.ts
- components.json
- BrandKey
- useOffreWidgetListState.helpers.ts
- offre/types.ts
- offre-map.ts
- OffreControls.vue
- SelectContent.vue
- OffreOfferCard.vue
- api.ts
- useOffreWidgetUiState.ts
- compilerOptions
- PopoverContent.vue
- package.json
- dependencies
- devDependencies
- utils.ts
- OffreOfferPricingPanel.vue
- OffreMapMarker.vue
- host-react-app-ready.ts
- useOffreMapSelection
- compilerOptions
- vite.config.ts
- popover/index.ts
- skeleton/index.ts
- OffreTourTypeTabs.vue
- coral-bonus.ts
- OffreMapSidebar.vue
- useOffreRussianNumerals
- OffreMapOverlayCard.vue
- useOffreOfferCard.ts
- scripts
- OffreResultsStateBoundary.vue
- Badge.vue
- tsconfig.json
- ViewModeSwitch.vue
- CitySelect.vue
- Coral Family Club shield asset
- Black map pin with circular center
- Pink-to-gold gradient map pin with circular center
- useOffreMapLocation.ts
- SelectScrollDownButton.vue
- SelectItem.vue
- SelectScrollUpButton.vue
- Blue location pin
- SelectTrigger.vue
- env.d.ts
- entry.test.ts
- tailwindcss
- @tailwindcss/vite
- terser
- src_components_ui_tabs_index_tabs
- src_components_ui_tabs_index_tabslist
- src_components_ui_tabs_index_tabstrigger

## God Nodes (most connected - your core abstractions)
1. `NormalizedOffreWidgetOptions` - 39 edges
2. `B2CProduct` - 23 edges
3. `OffreHotelRuntimeEntry` - 23 edges
4. `useOffreFiltersQueryState()` - 22 edges
5. `normalizeWidgetOptions()` - 19 edges
6. `isPlainObject()` - 18 edges
7. `B2CPriceSearchReference` - 18 edges
8. `useOffreWidgetController()` - 17 edges
9. `BrandKey` - 16 edges
10. `compilerOptions` - 16 edges

## Surprising Connections (you probably didn't know these)
- `IIFE embed contract` --semantically_similar_to--> `Embed/runtime boundary`  [INFERRED] [semantically similar]
  README.md → PROJECT_GRAPH.md
- `Products lifecycle` --shares_data_with--> `B2C API`  [INFERRED]
  PROJECT_GRAPH.md → README.md
- `CreateOffreWidgetAppParams` --references--> `WidgetPayload`  [EXTRACTED]
  src/app/create-offre-widget-app.ts → src/widget/types.ts
- `OffreProductsBatchMeta` --references--> `OffreRequestState`  [EXTRACTED]
  src/offre/api-types.ts → src/offre/types.ts
- `Props` --references--> `OffreMapDisplayPoint`  [EXTRACTED]
  src/offre/components/results/OffreMapSidebar/OffreMapSidebar.vue → src/offre/lib/offre-map.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Архитектурные слои Offre Widget** — project_graph_embed_runtime_boundary, project_graph_composition_root, project_graph_feature_domain_layer, readme_iife_embed_contract [EXTRACTED 1.00]
- **Coral Family Club visual identity** — src_offre_assets_coral_family_club_shield_asset, src_offre_assets_coral_family_club_shield_wordmark, src_offre_assets_coral_family_club_shield_brand_palette, src_offre_assets_coral_family_club_shield_light_blue_background, src_offre_assets_coral_family_club_shield_multicolor_typography [EXTRACTED 1.00]

## Communities (75 total, 8 thin omitted)

### Community 0 - "useOffreFiltersQueryState.helpers.ts"
Cohesion: 0.09
Nodes (48): src_offre_api_b2chotelsinforesult, src_offre_api_b2clistdeparturelocationsresult, src_offre_api_b2clocationdirectory, B2CHotelsInfoResult, B2CLocationDirectory, buildDepartureLocationMap(), buildDeparturesQueryKey(), buildDerivedDepartureOptions() (+40 more)

### Community 1 - "entry.ts"
Cohesion: 0.14
Nodes (25): MountedOffreWidget, src_styles_style, BootstrappedOffreWidget, cleanupMountedWidget(), clearMountedScriptMarker(), errorWidget(), getExistingMountedWidget(), getMountedWidgetsByInstanceId() (+17 more)

### Community 2 - "useOffreProductsCacheState.ts"
Cohesion: 0.09
Nodes (42): src_offre_api_b2cpricesearchreference, src_offre_api_b2cpricesearchresult, src_offre_api_b2cproduct, B2CPriceSearchReference, B2CProduct, resolveOfferListEntryKey(), resolveOfferListHotelId(), useOffreOffersListState() (+34 more)

### Community 3 - "fixed-directive.ts"
Cohesion: 0.11
Nodes (36): applyBoundaryBottomStyles(), applyFixed(), applyFixedStyles(), bindListeners(), collectScrollTargets(), computeState(), dispatchState(), ensurePlaceholder() (+28 more)

### Community 4 - "query.ts"
Cohesion: 0.08
Nodes (34): runConcurrentSettledTasks(), worker(), runConcurrentTasks(), src_offre_api_b2cadditionalfilter, src_offre_api_b2chotelsearchcriterias, src_offre_api_b2coffer, src_offre_api_b2cproducthotel, B2CAdditionalFilter (+26 more)

### Community 5 - "useOffreWidgetController.ts"
Cohesion: 0.06
Nodes (30): markOffrePerformance(), OFFRE_PERFORMANCE_MARKS, OffrePerformanceMark, emit, handleImageLoaded(), { normalizedProducts }, props, listMocks (+22 more)

### Community 6 - "OffreHotelRuntimeEntry"
Cohesion: 0.16
Nodes (19): src_offre_api_b2clocation, src_offre_api_offreproductsbatchresult, OffreProductsBatchResult, mocks, createHotel(), createQueryState(), mocks, ProductsCacheContextParams (+11 more)

### Community 7 - "OffreControlSelect.vue"
Cohesion: 0.17
Nodes (10): src_components_ui_select_index_select, src_components_ui_select_index_selectcontent, src_components_ui_select_index_selectitem, src_components_ui_select_index_selecttrigger, src_components_ui_select_index_selectvalue, modelValue, OffreControlSelectOption, Props (+2 more)

### Community 8 - "OffreMapView.vue"
Cohesion: 0.09
Nodes (19): Props, {
	activeHotelId,
	activeMapPoint,
	handleMarkerToggle,
	closeOverlay,
	selectPoint
}, {
	activeMapOverlayModel,
	overlayBounds
}, clusterer, hotelSearchQuery, lastAutoLocationKey, map, mapInitError (+11 more)

### Community 9 - "payload.ts"
Cohesion: 0.08
Nodes (47): isPlainObject(), mocks, mountRoot(), hotelOfferMocks, mountedApps, searchOptions, OffreWidgetControllerParams, normalizeRuntimeWidgetPayload() (+39 more)

### Community 10 - "product-offer.ts"
Cohesion: 0.16
Nodes (19): src_offre_api_b2chotelimage, src_offre_api_b2cofferroompassenger, B2CHotelImage, B2COfferRoomPassenger, useOffreOfferPricing(), buildMapSearchPoints(), getMapClusterPriceRange(), getOfferPassengersCount() (+11 more)

### Community 11 - "button/index.ts"
Cohesion: 0.57
Nodes (5): Props, buttonBaseClass, buttonSizeClasses, buttonVariantClasses, buttonVariantTones

### Community 12 - "OffreOfferGuestsControl.vue"
Cohesion: 0.08
Nodes (16): src_components_ui_separator_index_separator, activeChildAgeGridIndex, appliedAdultsCount, appliedChildrenAges, applyDraft(), canReset, CHILD_AGE_OPTIONS, draftAdultsCount (+8 more)

### Community 13 - "OffreWidgetRoot.vue"
Cohesion: 0.16
Nodes (15): CreateOffreWidgetAppResult, coralBrand, brandRegistry, getBrowserHostname(), isSupportedBrandKey(), resolveBrandDefinition(), resolveBrandKeyByHostname(), resolveBrandTheme() (+7 more)

### Community 14 - "api-types.ts"
Cohesion: 0.09
Nodes (22): B2CAdditionalFilterValue, B2CApiFailureKind, B2CApiMeta, B2CHotelCategoryReference, B2CHotelCoordinates, B2CHotelImageSize, B2CHotelLocation, B2CHotelLocationParent (+14 more)

### Community 15 - "Архитектурный граф Offre Widget"
Cohesion: 0.25
Nodes (11): Composition root, Направление зависимостей от boundary к domain, Embed/runtime boundary, Feature/domain layer, Map flow, Архитектурный граф Offre Widget, Products lifecycle, B2C API (+3 more)

### Community 16 - "RegionTabsNav.vue"
Cohesion: 0.20
Nodes (7): availableTabIds, hasInitialScrollSync, modelValue, Props, rootRef, visibleTabs, RegionTabItem

### Community 17 - "ScrollArea.vue"
Cohesion: 0.33
Nodes (4): delegatedProps, props, delegatedProps, props

### Community 18 - "search-criterias-builder.ts"
Cohesion: 0.21
Nodes (16): normalizeValue(), stableStringify(), src_offre_api_b2carrivallocationcriteria, src_offre_api_b2chotelinfo, src_offre_api_b2cpricesearchcriterias, B2CArrivalLocationCriteria, B2CHotelInfo, B2CPriceSearchCriterias (+8 more)

### Community 19 - "select/index.ts"
Cohesion: 0.22
Nodes (5): emits, forwarded, props, props, props

### Community 20 - "create-offre-widget-app.ts"
Cohesion: 0.23
Nodes (9): applyBrandTheme(), createOffreWidgetApp(), CreateOffreWidgetAppParams, mountOffreWidget(), createFallbackWidgetInstanceId(), createWidgetInstanceId(), createWidgetQueryClient(), getSupportedThemeClasses() (+1 more)

### Community 21 - "components.json"
Cohesion: 0.11
Nodes (18): aliases, components, lib, ui, utils, font, iconLibrary, registries (+10 more)

### Community 22 - "BrandKey"
Cohesion: 0.28
Nodes (11): BrandKey, devOffrePayloadBase, getDevOffrePayload(), bootstrapMonkeyWidget(), ensureMonkeyRoot(), ensureTestScreen(), ensureWidgetMount(), ensureWidgetPayload() (+3 more)

### Community 23 - "useOffreWidgetListState.helpers.ts"
Cohesion: 0.36
Nodes (11): canUseSessionStorage(), isOffreViewMode(), paginateProducts(), pruneTourTypeByHotelId(), readPersistedViewMode(), resolveTotalItems(), resolveViewModeStorageKey(), setNextHotelTourType() (+3 more)

### Community 24 - "offre/types.ts"
Cohesion: 0.19
Nodes (7): Props, termIconByKey, termIconClassByKey, OffreHotelRuntimeTimeframe, OffreOfferCardTerm, OffreOfferCardTermIcon, OffreSearchFields

### Community 25 - "offre-map.ts"
Cohesion: 0.25
Nodes (15): B2COffer, createState(), OffreMapPointsStateParams, OffreMapViewStateParams, useOffreMapOverlayState(), useOffreMapPointsState(), useOffreMapViewState(), buildBaseMapPoints() (+7 more)

### Community 26 - "OffreControls.vue"
Cohesion: 0.21
Nodes (10): modelValue, normalizedOptions, Props, emit, isDepartureDisabled, isTimeframeDisabled, Props, selectedDepartureId (+2 more)

### Community 27 - "SelectContent.vue"
Cohesion: 0.25
Nodes (7): src_components_ui_select_index_selectscrolldownbutton, src_components_ui_select_index_selectscrollupbutton, delegatedProps, emits, forwarded, portalTarget, props

### Community 28 - "OffreOfferCard.vue"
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

### Community 29 - "api.ts"
Cohesion: 0.15
Nodes (24): getOffrePerformanceNow(), B2C_ENDPOINTS, B2CApiEndpoint, classifyB2CApiFailure(), consultB2CApi(), createAbortReason(), createRequestSignal(), hotelPriceSearchList() (+16 more)

### Community 30 - "useOffreWidgetUiState.ts"
Cohesion: 0.28
Nodes (13): setup(), buildSelectedRoomCriterias(), canUseSessionStorage(), isPersistedGuestsState(), normalizeGuestsState(), OffreWidgetGuestsState, readPersistedGuestsState(), resolveGuestsStorageKey() (+5 more)

### Community 31 - "compilerOptions"
Cohesion: 0.08
Nodes (24): DOM, DOM.Iterable, ES2022, src/env.d.ts, src/**/*.ts, src/**/*.vue, vite/client, compilerOptions (+16 more)

### Community 32 - "PopoverContent.vue"
Cohesion: 0.29
Nodes (6): delegatedProps, emits, forwarded, portalTarget, props, offrePortalTargetKey

### Community 33 - "package.json"
Cohesion: 0.22
Nodes (8): name, overrides, postcss-url, ws, minimatch, private, type, version

### Community 34 - "dependencies"
Cohesion: 0.10
Nodes (21): clsx, dayjs, lucide-vue-next, dependencies, clsx, dayjs, lucide-vue-next, reka-ui (+13 more)

### Community 35 - "devDependencies"
Cohesion: 0.11
Nodes (19): jsdom, devDependencies, jsdom, sass-embedded, @types/node, typescript, vite, vite-plugin-monkey (+11 more)

### Community 36 - "utils.ts"
Cohesion: 0.28
Nodes (5): delegatedProps, props, props, SkeletonProps, cn()

### Community 37 - "OffreOfferPricingPanel.vue"
Cohesion: 0.18
Nodes (9): src_components_ui_popover_index_popover, src_components_ui_popover_index_popovercontent, src_components_ui_popover_index_popovertrigger, Props, isCashbackPopoverOpen, Props, modelValue, Props (+1 more)

### Community 38 - "OffreMapMarker.vue"
Cohesion: 0.25
Nodes (7): src_offre_components_results_icons_map_marker_default, src_offre_components_results_icons_map_marker_elite, src_offre_components_results_icons_map_marker_family, hasPriceLabel, markerIconSrc, Props, showPriceSkeleton

### Community 39 - "host-react-app-ready.ts"
Cohesion: 0.38
Nodes (4): createHostReadyTimeoutError(), hostReactAppReady(), HostReactAppReadyCallback, HostReactAppReadyOptions

### Community 40 - "useOffreMapSelection"
Cohesion: 0.24
Nodes (7): useOffreMapSelection(), focusPoint(), handleMarkerToggle(), openPopupForHotel(), selectPoint(), OffreMapOverlayStateParams, OffreMapSearchPoint

### Community 41 - "compilerOptions"
Cohesion: 0.17
Nodes (11): node, vite.config.ts, compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, strict (+3 more)

### Community 42 - "vite.config.ts"
Cohesion: 0.40
Nodes (3): ref_node_url, monkeyEntry, widgetEntry

### Community 43 - "popover/index.ts"
Cohesion: 0.29
Nodes (4): emits, forwarded, props, props

### Community 44 - "skeleton/index.ts"
Cohesion: 0.29
Nodes (4): src_components_ui_skeleton_index_skeleton, itemWidths, Props, Props

### Community 45 - "OffreTourTypeTabs.vue"
Cohesion: 0.24
Nodes (7): getHotelTriggerClass(), getPackageTriggerClass(), getTriggerSizeClass(), isCompact, modelValue, props, selectedValue

### Community 46 - "coral-bonus.ts"
Cohesion: 0.28
Nodes (8): calculateCoralBonus(), CoralBonusCalcPayload, CoralBonusCalculator, CoralBonusCalculatorResult, CoralBonusPromo, formatBonusCurrency(), loadCoralBonusCalculator(), Window

### Community 47 - "OffreMapSidebar.vue"
Cohesion: 0.32
Nodes (6): src_components_ui_scroll_area_index_scrollarea, emit, emitSearchQuery, handleSearchInput(), localSearchQuery, Props

### Community 48 - "useOffreRussianNumerals"
Cohesion: 0.33
Nodes (8): pluralizeRussianByCount(), RussianPluralForms, useOffreRussianNumerals(), formatAdultsCountLabel(), formatChildAgeLabel(), formatChildrenCountLabel(), formatPassengerPartyText(), resolvePassengerPartyLabel()

### Community 49 - "OffreMapOverlayCard.vue"
Cohesion: 0.25
Nodes (3): emit, Props, OffreMapOverlayModel

### Community 50 - "useOffreOfferCard.ts"
Cohesion: 0.29
Nodes (11): OffreOfferCardHotelCategory, useOffreOfferCard(), OffreOfferCardReferenceValue, useOffreOfferTerms(), formatOfferDate(), pluralizeNights(), resolveHotelImageUrl(), resolveOfferHref() (+3 more)

### Community 51 - "scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev:monkey, test, typecheck

### Community 52 - "OffreResultsStateBoundary.vue"
Cohesion: 0.29
Nodes (5): notice, props, ResultsStateDescriptor, NoticeVariant, Props

### Community 53 - "Badge.vue"
Cohesion: 0.47
Nodes (4): delegatedProps, props, badgeBaseClass, badgeVariantClasses

### Community 54 - "tsconfig.json"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 55 - "ViewModeSwitch.vue"
Cohesion: 0.24
Nodes (7): src_components_ui_button_index_button, decrement(), emit, increment(), Props, isListMode, modelValue

### Community 56 - "CitySelect.vue"
Cohesion: 0.47
Nodes (5): buildDepartureTriggerLabel(), modelValue, normalizedOptions, Props, OffreDepartureOption

### Community 57 - "Coral Family Club shield asset"
Cohesion: 0.60
Nodes (5): Coral Family Club shield asset, Coral Family Club brand palette, Light blue badge background, Blue yellow red typography, Coral Family Club wordmark

### Community 58 - "Black map pin with circular center"
Cohesion: 0.60
Nodes (5): High-contrast map marker styling, Geographic result location, Black map pin with circular center, Elite or premium result, Search results map

### Community 59 - "Pink-to-gold gradient map pin with circular center"
Cohesion: 0.60
Nodes (5): Geographic result location, Pink-to-gold gradient map pin with circular center, Family result category, Search results map, Warm pink and gold category styling

### Community 60 - "useOffreMapLocation.ts"
Cohesion: 0.47
Nodes (4): getLocationFromBoundsMock, MapLocationPoint, useOffreMapLocation(), buildMapPointsLocationKey()

### Community 61 - "SelectScrollDownButton.vue"
Cohesion: 0.50
Nodes (3): delegatedProps, forwardedProps, props

### Community 62 - "SelectItem.vue"
Cohesion: 0.50
Nodes (3): delegatedProps, forwardedProps, props

### Community 63 - "SelectScrollUpButton.vue"
Cohesion: 0.50
Nodes (3): delegatedProps, forwardedProps, props

### Community 64 - "Blue location pin"
Cohesion: 0.50
Nodes (4): Circular marker center, Geographic location, Blue location pin, Default map marker SVG asset

### Community 65 - "SelectTrigger.vue"
Cohesion: 0.50
Nodes (3): delegatedProps, forwardedProps, props

## Knowledge Gaps
- **294 isolated node(s):** `$schema`, `style`, `font`, `typescript`, `config` (+289 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `NormalizedOffreWidgetOptions` connect `payload.ts` to `useOffreFiltersQueryState.helpers.ts`, `useOffreProductsCacheState.ts`, `query.ts`, `useOffreWidgetController.ts`, `OffreHotelRuntimeEntry`, `OffreMapView.vue`, `OffreWidgetRoot.vue`, `search-criterias-builder.ts`, `OffreOfferCard.vue`, `api.ts`, `useOffreWidgetUiState.ts`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Why does `offrePortalTargetKey` connect `PopoverContent.vue` to `SelectContent.vue`, `create-offre-widget-app.ts`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Why does `cn()` connect `utils.ts` to `PopoverContent.vue`, `SelectTrigger.vue`, `button/index.ts`, `ScrollArea.vue`, `Badge.vue`, `SelectContent.vue`, `SelectScrollDownButton.vue`, `SelectItem.vue`, `SelectScrollUpButton.vue`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **What connects `$schema`, `style`, `font` to the rest of the system?**
  _294 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `useOffreFiltersQueryState.helpers.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08755760368663594 - nodes in this community are weakly interconnected._
- **Should `entry.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1396011396011396 - nodes in this community are weakly interconnected._
- **Should `useOffreProductsCacheState.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09074410163339383 - nodes in this community are weakly interconnected._