# Graph Report - offre-vue-widget-vite  (2026-12-28)

## Corpus Check
- 218 files · ~53,618 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 29 file(s) not represented in the graph (top: .scss 24, .css 4, (none) 1)

## Summary
- 1155 nodes · 2619 edges · 73 communities (67 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 38 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Создание приложения
- Кеш результатов
- Выбор фильтров
- Монтирование виджета
- Типы API
- Закрепление навигации
- Критерии поиска
- Позиционирование карты
- Панель фильтров
- Состав гостей
- Цены на карте
- Типы приложения
- Поиск предложений
- Контроллер виджета
- Контроллер виджета
- Стоимость предложения
- Настройка компонентов
- Состояние карты
- Состояние интерфейса
- Документация стенда
- Классы компонентов
- Зависимости виджета
- Контроллер виджета
- Условия предложения
- Контроллер виджета
- Инструменты разработки
- Прокрутка списка
- Программа CoralBonus
- Типы Node
- Тип тура
- Выбор на карте
- Хранение запросов
- Зависимости интерфейса
- Выбор значения
- Скелетоны загрузки
- Навигация регионов
- Карточка на карте
- Сборка Vite
- Баннер кешбэка
- Корневой компонент
- Типы предложений
- Объединение ответов
- Проверка IIFE
- Панель цен
- Портал виджета
- Отели на карте
- Список вариантов
- Метки карты
- Контроллер виджета
- Поток данных
- Стили кнопки
- Всплывающие панели
- Состояния результатов
- Формы числительных
- Команды проекта
- Стили значков
- Параллельные запросы
- Контроллер виджета
- Центр карты
- Настройки TypeScript
- Загрузчик CDN
- Эмблема Family Club
- Метка Elite
- Семейная метка
- Счётчик гостей
- Переопределения зависимостей
- Метка местоположения
- План регрессии
- Документация стенда
- Экспорты вкладок
- Экспорты вкладок
- Экспорты вкладок

## God Nodes (most connected - your core abstractions)
1. `vue` - 58 edges
2. `vitest` - 29 edges
3. `NormalizedOffreWidgetOptions` - 22 edges
4. `OffreHotelRuntimeEntry` - 21 edges
5. `useOffreFiltersQueryState()` - 21 edges
6. `normalizeWidgetOptions()` - 18 edges
7. `useOffreProductsCacheController()` - 18 edges
8. `compilerOptions` - 16 edges
9. `isPlainObject()` - 15 edges
10. `OffreTourType` - 14 edges

## Surprising Connections (you probably didn't know these)
- `JSON script payload marked data-offre-vue-test` --semantically_similar_to--> `Host JSON payload`  [INFERRED] [semantically similar]
  src/monkey/examples.html → PROJECT_GRAPH.md
- `Monkey development harness` --semantically_similar_to--> `Monkey live-site development harness`  [INFERRED] [semantically similar]
  README.md → PROJECT_GRAPH.md
- `Embeddable Coral and Sunmar Vue offer widget` --semantically_similar_to--> `Offre Widget system`  [INFERRED] [semantically similar]
  README.md → PROJECT_GRAPH.md
- `Embed and runtime boundary` --semantically_similar_to--> `Widget entry and bootstrap boundary`  [INFERRED] [semantically similar]
  README.md → PROJECT_GRAPH.md
- `JSON script payload marked data-offre-vue-test` --semantically_similar_to--> `Monkey development harness`  [INFERRED] [semantically similar]
  src/monkey/examples.html → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Coral Family Club visual identity** — src_offre_assets_coral_family_club_shield_asset, src_offre_assets_coral_family_club_shield_wordmark, src_offre_assets_coral_family_club_shield_brand_palette, src_offre_assets_coral_family_club_shield_light_blue_background, src_offre_assets_coral_family_club_shield_multicolor_typography [EXTRACTED 1.00]

## Communities (73 total, 6 thin omitted)

### Community 0 - "Создание приложения"
Cohesion: 0.06
Nodes (62): applyBrandTheme(), createOffreWidgetApp(), CreateOffreWidgetAppParams, CreateOffreWidgetAppResult, MountedOffreWidget, mountOffreWidget(), createFallbackWidgetInstanceId(), createWidgetInstanceId() (+54 more)

### Community 1 - "Кеш результатов"
Cohesion: 0.06
Nodes (58): src_components_ui_badge_index_badge, src_offre_api_b2cpricesearchreference, src_offre_api_b2cproduct, B2CProduct, src_offre_assets_coral_family_club_shield, cardTerms, {
	cashbackInfo,
	currentPriceLabel,
	discountPercent,
	hasFamilyClub,
	hasOfferHref,
	hotelCategoryName,
	hotelName,
	hotelOfferLoading,
	hotelOfferUnavailable,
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
}, emit (+50 more)

### Community 2 - "Выбор фильтров"
Cohesion: 0.08
Nodes (53): src_offre_api_b2chotelsinforesult, src_offre_api_b2clistdeparturelocationsresult, src_offre_api_b2clocationdirectory, listDepartureLocations(), listHotelsInfo(), B2CHotelInfo, B2CHotelsInfoResult, B2CLocationDirectory (+45 more)

### Community 3 - "Монтирование виджета"
Cohesion: 0.07
Nodes (43): ref_examples_html_raw, ImportMetaEnv, Window, bootstrapMonkeyWidget(), createHostReadyTimeoutError(), hostReactAppReady(), HostReactAppReadyCallback, HostReactAppReadyOptions (+35 more)

### Community 4 - "Типы API"
Cohesion: 0.06
Nodes (48): B2C_ENDPOINTS, B2CApiEndpoint, classifyB2CApiFailure(), consultB2CApi(), fetchJson(), hotelPriceSearchList(), HttpMethod, logOffreDebug() (+40 more)

### Community 5 - "Закрепление навигации"
Cohesion: 0.11
Nodes (36): applyBoundaryBottomStyles(), applyFixed(), applyFixedStyles(), bindListeners(), collectScrollTargets(), computeState(), dispatchState(), ensurePlaceholder() (+28 more)

### Community 6 - "Критерии поиска"
Cohesion: 0.12
Nodes (22): normalizeValue(), stableStringify(), src_offre_api_b2carrivallocationcriteria, src_offre_api_b2chotelinfo, src_offre_api_b2cpricesearchcriterias, B2CArrivalLocationCriteria, B2CPriceSearchCriterias, resolveIsMvMode() (+14 more)

### Community 7 - "Позиционирование карты"
Cohesion: 0.08
Nodes (26): Props, {
	activeHotelId,
	activeMapPoint,
	handleMarkerToggle,
	closeOverlay,
	selectPoint
}, {activeMapOverlayModel}, clusterer, hotelSearchQuery, lastAutoLocationKey, map, mapCanvas (+18 more)

### Community 8 - "Панель фильтров"
Cohesion: 0.08
Nodes (25): src_components_ui_select_index_select, src_components_ui_select_index_selectcontent, src_components_ui_select_index_selectgroup, src_components_ui_select_index_selectitem, src_components_ui_select_index_selecttrigger, src_components_ui_select_index_selectvalue, buildDepartureTriggerLabel(), modelValue (+17 more)

### Community 9 - "Состав гостей"
Cohesion: 0.08
Nodes (16): src_components_ui_separator_index_separator, activeChildAgeGridIndex, appliedAdultsCount, appliedChildrenAges, applyDraft(), canReset, CHILD_AGE_OPTIONS, draftAdultsCount (+8 more)

### Community 10 - "Цены на карте"
Cohesion: 0.14
Nodes (22): src_offre_api_b2cadditionalfilter, src_offre_api_b2chotelsearchcriterias, src_offre_api_b2cproducthotel, B2CAdditionalFilter, B2CHotelSearchCriterias, B2COffer, B2CProductHotel, createOffer() (+14 more)

### Community 11 - "Типы приложения"
Cohesion: 0.08
Nodes (24): DOM, DOM.Iterable, ES2022, src/env.d.ts, src/**/*.ts, src/**/*.vue, vite/client, compilerOptions (+16 more)

### Community 12 - "Поиск предложений"
Cohesion: 0.16
Nodes (17): src_offre_api_b2cpricesearchresult, src_offre_api_offreproductsbatchresult, B2CPriceSearchResult, OffreProductsBatchResult, createHotel(), createQueryState(), mocks, buildProductsQueryDescriptorsDebugPayload() (+9 more)

### Community 13 - "Контроллер виджета"
Cohesion: 0.17
Nodes (10): vue, useOffreLoadMoreState(), useOffreProductsBackfillState(), useOffreRegionPagingState(), OffreWidgetControllerParams, useOffreWidgetRuntimeState(), src_offre_lib_payload_getwidgethotelid, OffreHotelRuntimeTimeframe (+2 more)

### Community 14 - "Контроллер виджета"
Cohesion: 0.16
Nodes (12): @tanstack/vue-query, vitest, createWidgetQueryClient(), src_offre_api_b2clocation, mocks, setup(), useOffreProductsDataState(), useOffreProductsQuery() (+4 more)

### Community 15 - "Стоимость предложения"
Cohesion: 0.17
Nodes (16): src_offre_api_b2chotelimage, src_offre_api_b2coffer, src_offre_api_b2cofferroompassenger, useOffreOfferPricing(), {
  formatAdultsCountLabel,
  formatChildrenCountLabel
}, formatPassengerPartyText(), normalizePriceValue(), normalizePricingOption() (+8 more)

### Community 16 - "Настройка компонентов"
Cohesion: 0.11
Nodes (18): aliases, components, lib, ui, utils, font, iconLibrary, registries (+10 more)

### Community 17 - "Состояние карты"
Cohesion: 0.24
Nodes (16): createState(), OffreMapPointsStateParams, useOffreMapOverlayState(), useOffreMapPointsState(), buildBaseMapPoints(), buildHotelIdSet(), buildMapSearchPoints(), buildPointsByHotelId() (+8 more)

### Community 18 - "Состояние интерфейса"
Cohesion: 0.27
Nodes (12): buildSelectedRoomCriterias(), canUseSessionStorage(), isPersistedGuestsState(), normalizeGuestsState(), OffreWidgetGuestsState, readPersistedGuestsState(), resolveGuestsStorageKey(), resolveInitialGuestsState() (+4 more)

### Community 19 - "Документация стенда"
Cohesion: 0.15
Nodes (17): Coral and Sunmar themes, Vue app composition root, Host JSON payload, Visibility-based lazy widget mounting, Monkey live-site development harness, Offre Widget system, Payload sanitization and normalization, QueryClient and sessionStorage persistence (+9 more)

### Community 20 - "Классы компонентов"
Cohesion: 0.16
Nodes (10): delegatedProps, props, delegatedProps, props, delegatedProps, forwardedProps, props, delegatedProps (+2 more)

### Community 21 - "Зависимости виджета"
Cohesion: 0.12
Nodes (15): name, private, type, version, clsx, dayjs, sass-embedded, tailwind-merge (+7 more)

### Community 22 - "Контроллер виджета"
Cohesion: 0.18
Nodes (9): getOffrePerformanceNow(), markOffrePerformance(), OFFRE_PERFORMANCE_MARKS, OffrePerformanceMark, handleImageLoaded(), IntersectionCallback, setup(), useOffreWidgetVisibilityState() (+1 more)

### Community 23 - "Условия предложения"
Cohesion: 0.28
Nodes (12): B2CPriceSearchReference, OffreOfferCardHotelCategory, useOffreOfferCard(), OffreOfferCardReferenceValue, useOffreOfferTerms(), formatOfferDate(), pluralizeNights(), resolveHotelImageUrl() (+4 more)

### Community 24 - "Контроллер виджета"
Cohesion: 0.38
Nodes (10): canUseSessionStorage(), isOffreViewMode(), paginateProducts(), readPersistedViewMode(), resolveTotalItems(), resolveViewModeStorageKey(), setNextHotelTourType(), writePersistedViewMode() (+2 more)

### Community 25 - "Инструменты разработки"
Cohesion: 0.15
Nodes (13): devDependencies, jsdom, sass-embedded, tailwindcss, @tailwindcss/vite, terser, @types/node, typescript (+5 more)

### Community 26 - "Прокрутка списка"
Cohesion: 0.15
Nodes (8): emits, forwarded, props, props, delegatedProps, forwardedProps, props, props

### Community 27 - "Программа CoralBonus"
Cohesion: 0.26
Nodes (10): useCoralBonus(), calculateCoralBonus(), CoralBonusCalcPayload, CoralBonusCalculator, CoralBonusCalculatorResult, CoralBonusInfo, CoralBonusPromo, formatBonusCurrency() (+2 more)

### Community 28 - "Типы Node"
Cohesion: 0.17
Nodes (11): node, vite.config.ts, compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, strict (+3 more)

### Community 29 - "Тип тура"
Cohesion: 0.20
Nodes (10): src_components_ui_toggle_group_index_togglegroup, src_components_ui_toggle_group_index_togglegroupitem, getHotelTriggerClass(), getPackageTriggerClass(), getTriggerSizeClass(), isCompact, modelValue, props (+2 more)

### Community 30 - "Выбор на карте"
Cohesion: 0.24
Nodes (7): useOffreMapSelection(), focusPoint(), handleMarkerToggle(), openPopupForHotel(), selectPoint(), OffreMapOverlayStateParams, OffreMapSearchPoint

### Community 31 - "Хранение запросов"
Cohesion: 0.23
Nodes (11): cachePolicy, canUseSessionStorage(), createOffreQueryPersister(), createSessionStorageAdapter(), gcOffreQueryPersisters(), isCompleteBatch(), offreQueryConfig, offreQueryKeys (+3 more)

### Community 32 - "Зависимости интерфейса"
Cohesion: 0.18
Nodes (11): dependencies, clsx, dayjs, lucide-vue-next, reka-ui, tailwind-merge, @tanstack/query-persist-client-core, @tanstack/vue-query (+3 more)

### Community 33 - "Выбор значения"
Cohesion: 0.20
Nodes (8): reka-ui, @vueuse/core, delegatedProps, forwardedProps, props, delegatedProps, forwardedProps, props

### Community 34 - "Скелетоны загрузки"
Cohesion: 0.20
Nodes (6): src_components_ui_skeleton_index_skeleton, props, SkeletonProps, itemWidths, Props, Props

### Community 35 - "Навигация регионов"
Cohesion: 0.18
Nodes (7): availableTabIds, hasInitialScrollSync, modelValue, Props, rootRef, visibleTabs, RegionTabItem

### Community 36 - "Карточка на карте"
Cohesion: 0.22
Nodes (3): lucide-vue-next, emit, Props

### Community 37 - "Сборка Vite"
Cohesion: 0.20
Nodes (7): ref_node_url, @tailwindcss/vite, vite, vite-plugin-monkey, @vitejs/plugin-vue, monkeyEntry, widgetEntry

### Community 38 - "Баннер кешбэка"
Cohesion: 0.20
Nodes (6): src_components_ui_popover_index_popover, src_components_ui_popover_index_popovercontent, src_components_ui_popover_index_popovertrigger, Props, isCashbackPopoverOpen, Props

### Community 39 - "Корневой компонент"
Cohesion: 0.24
Nodes (7): {
	activeRegionId,
	departures,
	departuresError,
	hotelsInfoError,
	departuresLoading,
	regionTabs,
	regionsLoading,
	selectedDeparture,
	selectedDepartureId,
	selectedTimeframe,
	timeframeOptions,
	setActiveRegion,
	defaultGuests,
	selectedGuests,
	effectiveSearchOptions,
	handleGuestsApply,
	handleGuestsReset,
	viewMode,
	hotelRuntimeById,
	productsPartial,
	loadMorePending,
	regionProductsSource,
	mapProductsSource,
	productReferenceSource,
	effectiveProductsError,
	effectiveNoMatchedProducts,
	totalProducts,
	canLoadMore,
	paginatedProducts,
	tourTypeByHotelId,
	setHotelTourType,
	loadMoreIssueMessage,
	loadMoreSkeletonItems,
	loadMoreButtonLabel,
	handleLoadMore,
	navigationFixedOptions,
	navigationFloating,
	hasActivatedMapView,
	mapViewKey,
	productsListState,
	mapProductsState,
	showRegionSkeleton,
	showMapSkeleton
}, OffreWidgetRootProps, props, mocks, mountRoot(), widgetRootRef, src_offre_lib_payload_normalizedwidgethoteldescriptor

### Community 40 - "Типы предложений"
Cohesion: 0.22
Nodes (5): Props, termIconByKey, termIconClassByKey, OffreOfferCardTerm, OffreOfferCardTermIcon

### Community 41 - "Объединение ответов"
Cohesion: 0.44
Nodes (8): aggregateProductsBatch(), dedupeProductsByHotelId(), getPriceSearchProducts(), mergeReference(), resolveProductPrice(), resolveProductsRequestState(), sortProductsBySourceOrder(), stripReferenceFields()

### Community 42 - "Проверка IIFE"
Cohesion: 0.22
Nodes (4): jsdom, ref_node_assert, ref_node_fs, { window }

### Community 43 - "Панель цен"
Cohesion: 0.25
Nodes (5): src_components_ui_button_index_button, modelValue, Props, isListMode, modelValue

### Community 44 - "Портал виджета"
Cohesion: 0.29
Nodes (6): delegatedProps, emits, forwarded, portalTarget, props, offrePortalTargetKey

### Community 45 - "Отели на карте"
Cohesion: 0.32
Nodes (6): src_components_ui_scroll_area_index_scrollarea, emit, emitSearchQuery, handleSearchInput(), localSearchQuery, Props

### Community 46 - "Список вариантов"
Cohesion: 0.25
Nodes (7): src_components_ui_select_index_selectscrolldownbutton, src_components_ui_select_index_selectscrollupbutton, delegatedProps, emits, forwarded, portalTarget, props

### Community 47 - "Метки карты"
Cohesion: 0.25
Nodes (7): src_offre_components_results_icons_map_marker_default, src_offre_components_results_icons_map_marker_elite, src_offre_components_results_icons_map_marker_family, hasPriceLabel, markerIconSrc, Props, showPriceSkeleton

### Community 48 - "Контроллер виджета"
Cohesion: 0.39
Nodes (4): createProductsViewState(), OffreWidgetResultsStateParams, useOffreWidgetResultsState(), resolveProductsListState()

### Community 49 - "Поток данных"
Cohesion: 0.43
Nodes (7): B2C API and API client, Offre widget controller, Hotel, departure, region, and timeframe filters, Offer list and map UI, Products cache and region accumulation, Products query and data lifecycle, Filters and directories load before offer search

### Community 50 - "Стили кнопки"
Cohesion: 0.57
Nodes (5): Props, buttonBaseClass, buttonSizeClasses, buttonVariantClasses, buttonVariantTones

### Community 51 - "Всплывающие панели"
Cohesion: 0.29
Nodes (4): emits, forwarded, props, props

### Community 52 - "Состояния результатов"
Cohesion: 0.29
Nodes (5): notice, props, ResultsStateDescriptor, NoticeVariant, Props

### Community 53 - "Формы числительных"
Cohesion: 0.43
Nodes (5): pluralizeRussianByCount(), RussianPluralForms, useOffreRussianNumerals(), formatAdultsCountLabel(), formatChildAgeLabel()

### Community 54 - "Команды проекта"
Cohesion: 0.33
Nodes (6): scripts, build, dev:monkey, postbuild, test, typecheck

### Community 55 - "Стили значков"
Cohesion: 0.47
Nodes (4): delegatedProps, props, badgeBaseClass, badgeVariantClasses

### Community 56 - "Параллельные запросы"
Cohesion: 0.53
Nodes (3): runConcurrentSettledTasks(), worker(), runConcurrentTasks()

### Community 57 - "Контроллер виджета"
Cohesion: 0.33
Nodes (4): hotelOfferMocks, mountedApps, searchOptions, src_offre_lib_payload_normalizedoffrewidgetoptions

### Community 58 - "Центр карты"
Cohesion: 0.47
Nodes (4): getLocationFromBoundsMock, MapLocationPoint, useOffreMapLocation(), buildMapPointsLocationKey()

### Community 59 - "Настройки TypeScript"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 60 - "Загрузчик CDN"
Cohesion: 0.50
Nodes (3): hostReactAppReady(), load(), loadScript()

### Community 61 - "Эмблема Family Club"
Cohesion: 0.60
Nodes (5): Coral Family Club shield asset, Coral Family Club brand palette, Light blue badge background, Blue yellow red typography, Coral Family Club wordmark

### Community 62 - "Метка Elite"
Cohesion: 0.60
Nodes (5): High-contrast map marker styling, Geographic result location, Black map pin with circular center, Elite or premium result, Search results map

### Community 63 - "Семейная метка"
Cohesion: 0.60
Nodes (5): Geographic result location, Pink-to-gold gradient map pin with circular center, Family result category, Search results map, Warm pink and gold category styling

### Community 64 - "Счётчик гостей"
Cohesion: 0.60
Nodes (4): decrement(), emit, increment(), Props

### Community 65 - "Переопределения зависимостей"
Cohesion: 0.50
Nodes (4): overrides, postcss-url, ws, minimatch

### Community 66 - "Метка местоположения"
Cohesion: 0.50
Nodes (4): Circular marker center, Geographic location, Blue location pin, Default map marker SVG asset

## Knowledge Gaps
- **341 isolated node(s):** `OffrePerformanceMark`, `IntersectionCallback`, `CreateOffreWidgetAppParams`, `CreateOffreWidgetAppResult`, `OffreHotelTimeframeEntry` (+336 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 455 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vue` connect `Контроллер виджета` to `Создание приложения`, `Кеш результатов`, `Критерии поиска`, `Позиционирование карты`, `Панель фильтров`, `Состав гостей`, `Цены на карте`, `Поиск предложений`, `Контроллер виджета`, `Стоимость предложения`, `Состояние карты`, `Состояние интерфейса`, `Зависимости виджета`, `Контроллер виджета`, `Программа CoralBonus`, `Тип тура`, `Выбор на карте`, `Выбор значения`, `Навигация регионов`, `Баннер кешбэка`, `Корневой компонент`, `Панель цен`, `Портал виджета`, `Отели на карте`, `Список вариантов`, `Метки карты`, `Контроллер виджета`, `Стили кнопки`, `Состояния результатов`, `Стили значков`, `Контроллер виджета`?**
  _High betweenness centrality (0.208) - this node is a cross-community bridge._
- **Why does `vitest` connect `Контроллер виджета` to `Создание приложения`, `Кеш результатов`, `Монтирование виджета`, `Типы API`, `Критерии поиска`, `Позиционирование карты`, `Цены на карте`, `Поиск предложений`, `Контроллер виджета`, `Стоимость предложения`, `Состояние карты`, `Состояние интерфейса`, `Зависимости виджета`, `Контроллер виджета`, `Программа CoralBonus`, `Выбор на карте`, `Корневой компонент`, `Контроллер виджета`, `Контроллер виджета`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Инструменты разработки` to `Зависимости виджета`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **What connects `OffrePerformanceMark`, `IntersectionCallback`, `CreateOffreWidgetAppParams` to the rest of the system?**
  _341 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Создание приложения` be split into smaller, more focused modules?**
  _Cohesion score 0.06292749658002736 - nodes in this community are weakly interconnected._
- **Should `Кеш результатов` be split into smaller, more focused modules?**
  _Cohesion score 0.056962025316455694 - nodes in this community are weakly interconnected._
- **Should `Выбор фильтров` be split into smaller, more focused modules?**
  _Cohesion score 0.08033362598770852 - nodes in this community are weakly interconnected._