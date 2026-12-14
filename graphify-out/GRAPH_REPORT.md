# Graph Report - offre-vue-widget-vite  (2026-12-14)

## Corpus Check
- 217 files · ~52,255 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 28 file(s) not represented in the graph (top: .scss 24, .css 3, (none) 1)

## Summary
- 1146 nodes · 2601 edges · 79 communities (70 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 37 edges (avg confidence: 0.86)
- Token cost: unavailable for local agent extraction

## Community Hubs (Navigation)
- Контроллер виджета
- Создание приложения
- Монтирование виджета
- Закрепление навигации
- Кеш результатов
- Типы API
- Панель фильтров
- Выбор фильтров
- Позиционирование карты
- Состав гостей
- Типы приложения
- Поиск предложений
- Критерии поиска
- Справочники фильтров
- Стоимость предложения
- Настройка компонентов
- Документация стенда
- Цены на карте
- Карточка предложения
- Транспорт API
- Список предложений
- Состояние карты
- Условия предложения
- Хранение запросов
- Состояние интерфейса
- Зависимости виджета
- Инструменты разработки
- Классы компонентов
- Прокрутка списка
- Типы предложений
- Программа CoralBonus
- Выбор значения
- Типы Node
- Цены отеля
- Выбор на карте
- Зависимости интерфейса
- Скелетоны загрузки
- Тип тура
- Сборка Vite
- Тесты поиска
- Баннер кешбэка
- Отели на карте
- Корневой компонент
- Навигация регионов
- Названия городов
- Объединение ответов
- Проверка IIFE
- Карточка на карте
- Панель цен
- Портал виджета
- Список вариантов
- Метки карты
- Поток данных
- Стили кнопки
- Всплывающие панели
- Состояния результатов
- Согласование выбора
- Формы числительных
- Команды проекта
- Стили значков
- Параллельные запросы
- Центр карты
- Состояние карточки
- Настройки TypeScript
- Загрузчик CDN
- Тесты кеша
- Эмблема Family Club
- Метка Elite
- Семейная метка
- Счётчик гостей
- Переопределения зависимостей
- Разделитель интерфейса
- Метка местоположения
- Данные предложений
- План регрессии
- Экспорты вкладок
- Экспорты вкладок
- Экспорты вкладок

## God Nodes (most connected - your core abstractions)
1. `vue` - 56 edges
2. `vitest` - 29 edges
3. `NormalizedOffreWidgetOptions` - 22 edges
4. `OffreHotelRuntimeEntry` - 21 edges
5. `useOffreFiltersQueryState()` - 21 edges
6. `useOffreProductsCacheController()` - 19 edges
7. `normalizeWidgetOptions()` - 18 edges
8. `isPlainObject()` - 18 edges
9. `compilerOptions` - 16 edges
10. `mountOffreWidgetFromScript()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `Embeddable Coral and Sunmar Vue offer widget` --semantically_similar_to--> `Offre Widget system`  [INFERRED] [semantically similar]
  README.md → PROJECT_GRAPH.md
- `JSON script payload marked data-offre-vue-test` --semantically_similar_to--> `Host JSON payload`  [INFERRED] [semantically similar]
  src/monkey/examples.html → PROJECT_GRAPH.md
- `Embed and runtime boundary` --semantically_similar_to--> `Widget entry and bootstrap boundary`  [INFERRED] [semantically similar]
  README.md → PROJECT_GRAPH.md
- `Monkey development harness` --semantically_similar_to--> `Monkey live-site development harness`  [INFERRED] [semantically similar]
  README.md → PROJECT_GRAPH.md
- `JSON script payload marked data-offre-vue-test` --semantically_similar_to--> `Monkey development harness`  [INFERRED] [semantically similar]
  src/monkey/examples.html → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Coral Family Club visual identity** — src_offre_assets_coral_family_club_shield_asset, src_offre_assets_coral_family_club_shield_wordmark, src_offre_assets_coral_family_club_shield_brand_palette, src_offre_assets_coral_family_club_shield_light_blue_background, src_offre_assets_coral_family_club_shield_multicolor_typography [EXTRACTED 1.00]

## Communities (79 total, 9 thin omitted)

### Community 0 - "Контроллер виджета"
Cohesion: 0.05
Nodes (48): vitest, vue, markOffrePerformance(), OFFRE_PERFORMANCE_MARKS, OffrePerformanceMark, initYmapsMock, mountView(), hotelOfferMocks (+40 more)

### Community 1 - "Создание приложения"
Cohesion: 0.06
Nodes (61): applyBrandTheme(), createOffreWidgetApp(), CreateOffreWidgetAppParams, CreateOffreWidgetAppResult, mountOffreWidget(), createFallbackWidgetInstanceId(), createWidgetInstanceId(), coralBrand (+53 more)

### Community 2 - "Монтирование виджета"
Cohesion: 0.07
Nodes (43): ref_examples_html_raw, MountedOffreWidget, ImportMetaEnv, Window, bootstrapMonkeyWidget(), createHostReadyTimeoutError(), hostReactAppReady(), HostReactAppReadyCallback (+35 more)

### Community 3 - "Закрепление навигации"
Cohesion: 0.11
Nodes (36): applyBoundaryBottomStyles(), applyFixed(), applyFixedStyles(), bindListeners(), collectScrollTargets(), computeState(), dispatchState(), ensurePlaceholder() (+28 more)

### Community 4 - "Кеш результатов"
Cohesion: 0.18
Nodes (27): createOffreProductsCacheBaseState(), createHotelIdSet(), createOffreProductsCacheRefs(), filterProductsByHotelIds(), mergeBootstrappedRegionIds(), mergeCachedProducts(), mergeFetchedHotelIds(), RegionOutcome (+19 more)

### Community 5 - "Типы API"
Cohesion: 0.07
Nodes (30): B2CAdditionalFilterValue, B2CApiFailure, B2CApiFailureKind, B2CApiMeta, B2CApiRequestOptions, B2CApiResponse, B2CHotelCategoryReference, B2CHotelCoordinates (+22 more)

### Community 6 - "Панель фильтров"
Cohesion: 0.08
Nodes (25): src_components_ui_select_index_select, src_components_ui_select_index_selectcontent, src_components_ui_select_index_selectgroup, src_components_ui_select_index_selectitem, src_components_ui_select_index_selecttrigger, src_components_ui_select_index_selectvalue, buildDepartureTriggerLabel(), modelValue (+17 more)

### Community 7 - "Выбор фильтров"
Cohesion: 0.15
Nodes (24): src_offre_api_b2chotelinfo, src_offre_api_b2clocation, src_offre_api_b2clocationdirectory, B2CHotelInfo, B2CLocationDirectory, buildDepartureOptions(), buildHotelInfoById(), buildHotelsDirectory() (+16 more)

### Community 8 - "Позиционирование карты"
Cohesion: 0.08
Nodes (24): Props, {
	activeHotelId,
	activeMapPoint,
	handleMarkerToggle,
	closeOverlay,
	selectPoint
}, {activeMapOverlayModel}, clusterer, hotelSearchQuery, lastAutoLocationKey, map, mapCanvas (+16 more)

### Community 9 - "Состав гостей"
Cohesion: 0.08
Nodes (16): src_components_ui_separator_index_separator, activeChildAgeGridIndex, appliedAdultsCount, appliedChildrenAges, applyDraft(), canReset, CHILD_AGE_OPTIONS, draftAdultsCount (+8 more)

### Community 10 - "Типы приложения"
Cohesion: 0.08
Nodes (24): DOM, DOM.Iterable, ES2022, src/env.d.ts, src/**/*.ts, src/**/*.vue, vite/client, compilerOptions (+16 more)

### Community 11 - "Поиск предложений"
Cohesion: 0.20
Nodes (18): getOffrePerformanceNow(), hotelPriceSearchList(), packagePriceSearchList(), src_offre_api_offreproductsbatchresult, buildProductsQueryDescriptorsDebugPayload(), buildProductsQueryTimingDebugPayload(), OffreProductsQueryMode, resolveNoMatchedProducts() (+10 more)

### Community 12 - "Критерии поиска"
Cohesion: 0.22
Nodes (14): normalizeValue(), stableStringify(), src_offre_api_b2carrivallocationcriteria, src_offre_api_b2cpricesearchcriterias, B2CArrivalLocationCriteria, B2CPriceSearchCriterias, buildOffreProductQueries(), HOTEL_COMMON_SEARCH_CRITERIAS (+6 more)

### Community 13 - "Справочники фильтров"
Cohesion: 0.26
Nodes (20): src_offre_api_b2chotelsinforesult, src_offre_api_b2clistdeparturelocationsresult, B2CHotelsInfoResult, buildDepartureLocationMap(), buildDeparturesQueryKey(), buildDerivedDepartureOptions(), buildDerivedRegionOptions(), buildDerivedRegionTabs() (+12 more)

### Community 14 - "Стоимость предложения"
Cohesion: 0.17
Nodes (17): dayjs, src_offre_api_b2chotelimage, src_offre_api_b2cofferroompassenger, useOffreOfferPricing(), {
  formatAdultsCountLabel,
  formatChildrenCountLabel
}, formatCurrencySafe(), formatPassengerPartyText(), normalizePriceValue() (+9 more)

### Community 15 - "Настройка компонентов"
Cohesion: 0.11
Nodes (18): aliases, components, lib, ui, utils, font, iconLibrary, registries (+10 more)

### Community 16 - "Документация стенда"
Cohesion: 0.14
Nodes (18): Refresh project and Graphify maps after structural changes, Coral and Sunmar themes, Vue app composition root, Host JSON payload, Visibility-based lazy widget mounting, Monkey live-site development harness, Offre Widget system, Payload sanitization and normalization (+10 more)

### Community 17 - "Цены на карте"
Cohesion: 0.20
Nodes (13): @tanstack/vue-query, createOffer(), createProduct(), createSearchOptions(), mocks, runInApp(), setup(), setupMapAndList() (+5 more)

### Community 18 - "Карточка предложения"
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
}, emit, handleImageLoad(), hasLabels, hasUsps, imageFailed (+4 more)

### Community 19 - "Транспорт API"
Cohesion: 0.23
Nodes (12): B2C_ENDPOINTS, B2CApiEndpoint, classifyB2CApiFailure(), consultB2CApi(), createAbortReason(), createRequestSignal(), HttpMethod, listDepartureLocations() (+4 more)

### Community 20 - "Список предложений"
Cohesion: 0.19
Nodes (11): src_offre_api_b2cproduct, B2CProduct, emit, { normalizedProducts }, props, listMocks, mountedApps, resolveOfferListEntryKey() (+3 more)

### Community 21 - "Состояние карты"
Cohesion: 0.29
Nodes (12): createState(), OffreMapPointsStateParams, useOffreMapOverlayState(), useOffreMapPointsState(), buildBaseMapPoints(), buildHotelIdSet(), buildMapSearchPoints(), buildPointsByHotelId() (+4 more)

### Community 22 - "Условия предложения"
Cohesion: 0.26
Nodes (13): src_offre_api_b2coffer, B2CPriceSearchReference, OffreOfferCardHotelCategory, useOffreOfferCard(), OffreOfferCardReferenceValue, useOffreOfferTerms(), formatOfferDate(), pluralizeNights() (+5 more)

### Community 23 - "Хранение запросов"
Cohesion: 0.20
Nodes (12): @tanstack/query-persist-client-core, src_offre_api_b2chotelsearchcriterias, canUseSessionStorage(), createOffreQueryPersister(), createSessionStorageAdapter(), gcOffreQueryPersisters(), isCompleteBatch(), offreQueryConfig (+4 more)

### Community 24 - "Состояние интерфейса"
Cohesion: 0.36
Nodes (12): buildSelectedRoomCriterias(), canUseSessionStorage(), isPersistedGuestsState(), normalizeGuestsState(), OffreWidgetGuestsState, readPersistedGuestsState(), resolveGuestsStorageKey(), resolveInitialGuestsState() (+4 more)

### Community 25 - "Зависимости виджета"
Cohesion: 0.14
Nodes (13): name, private, type, version, clsx, sass-embedded, tailwind-merge, tailwindcss (+5 more)

### Community 26 - "Инструменты разработки"
Cohesion: 0.15
Nodes (13): devDependencies, jsdom, sass-embedded, tailwindcss, @tailwindcss/vite, terser, @types/node, typescript (+5 more)

### Community 27 - "Классы компонентов"
Cohesion: 0.22
Nodes (8): delegatedProps, props, delegatedProps, props, delegatedProps, forwardedProps, props, cn()

### Community 28 - "Прокрутка списка"
Cohesion: 0.15
Nodes (8): emits, forwarded, props, props, delegatedProps, forwardedProps, props, props

### Community 29 - "Типы предложений"
Cohesion: 0.19
Nodes (7): Props, termIconByKey, termIconClassByKey, OffreHotelRuntimeTimeframe, OffreOfferCardTerm, OffreOfferCardTermIcon, OffreSearchFields

### Community 30 - "Программа CoralBonus"
Cohesion: 0.26
Nodes (10): useCoralBonus(), calculateCoralBonus(), CoralBonusCalcPayload, CoralBonusCalculator, CoralBonusCalculatorResult, CoralBonusInfo, CoralBonusPromo, formatBonusCurrency() (+2 more)

### Community 31 - "Выбор значения"
Cohesion: 0.20
Nodes (9): lucide-vue-next, reka-ui, @vueuse/core, delegatedProps, forwardedProps, props, delegatedProps, forwardedProps (+1 more)

### Community 32 - "Типы Node"
Cohesion: 0.17
Nodes (11): node, vite.config.ts, compilerOptions, allowSyntheticDefaultImports, composite, module, moduleResolution, strict (+3 more)

### Community 33 - "Цены отеля"
Cohesion: 0.21
Nodes (10): src_offre_api_b2cadditionalfilter, src_offre_api_b2cproducthotel, B2CAdditionalFilter, B2CHotelSearchCriterias, B2COffer, B2CProductHotel, buildHotelOfferAdditionalFilters(), buildHotelOfferSearchCriterias() (+2 more)

### Community 34 - "Выбор на карте"
Cohesion: 0.24
Nodes (7): useOffreMapSelection(), focusPoint(), handleMarkerToggle(), openPopupForHotel(), selectPoint(), OffreMapOverlayStateParams, OffreMapSearchPoint

### Community 35 - "Зависимости интерфейса"
Cohesion: 0.18
Nodes (11): dependencies, clsx, dayjs, lucide-vue-next, reka-ui, tailwind-merge, @tanstack/query-persist-client-core, @tanstack/vue-query (+3 more)

### Community 36 - "Скелетоны загрузки"
Cohesion: 0.20
Nodes (6): src_components_ui_skeleton_index_skeleton, props, SkeletonProps, itemWidths, Props, Props

### Community 37 - "Тип тура"
Cohesion: 0.22
Nodes (9): src_components_ui_toggle_group_index_togglegroup, src_components_ui_toggle_group_index_togglegroupitem, getHotelTriggerClass(), getPackageTriggerClass(), getTriggerSizeClass(), isCompact, modelValue, props (+1 more)

### Community 38 - "Сборка Vite"
Cohesion: 0.20
Nodes (7): ref_node_url, @tailwindcss/vite, vite, vite-plugin-monkey, @vitejs/plugin-vue, monkeyEntry, widgetEntry

### Community 39 - "Тесты поиска"
Cohesion: 0.29
Nodes (6): createWidgetQueryClient(), src_offre_api_b2cpricesearchresult, createHotel(), createQueryState(), mocks, resolveProductsQueryMode()

### Community 40 - "Баннер кешбэка"
Cohesion: 0.20
Nodes (6): src_components_ui_popover_index_popover, src_components_ui_popover_index_popovercontent, src_components_ui_popover_index_popovertrigger, Props, isCashbackPopoverOpen, Props

### Community 41 - "Отели на карте"
Cohesion: 0.27
Nodes (8): src_components_ui_scroll_area_index_scrollarea, emit, emitSearchQuery, handleSearchInput(), localSearchQuery, Props, OffreMapBasePoint, OffreMapDisplayPoint

### Community 42 - "Корневой компонент"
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
	productsFetching,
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

### Community 43 - "Навигация регионов"
Cohesion: 0.20
Nodes (6): availableTabIds, hasInitialScrollSync, modelValue, Props, rootRef, visibleTabs

### Community 44 - "Названия городов"
Cohesion: 0.31
Nodes (8): citiesDictionary, CityDictionaryEntry, CityFieldName, getCityCorrectName(), getCityField(), getCityGenitiveCase(), capitalizeFirst(), formatDepartureLabel()

### Community 45 - "Объединение ответов"
Cohesion: 0.44
Nodes (8): aggregateProductsBatch(), dedupeProductsByHotelId(), getPriceSearchProducts(), mergeReference(), resolveProductPrice(), resolveProductsRequestState(), sortProductsBySourceOrder(), stripReferenceFields()

### Community 46 - "Проверка IIFE"
Cohesion: 0.22
Nodes (4): jsdom, ref_node_assert, ref_node_fs, { window }

### Community 47 - "Карточка на карте"
Cohesion: 0.25
Nodes (3): emit, Props, OffreMapOverlayModel

### Community 48 - "Панель цен"
Cohesion: 0.25
Nodes (5): src_components_ui_button_index_button, modelValue, Props, isListMode, modelValue

### Community 49 - "Портал виджета"
Cohesion: 0.29
Nodes (6): delegatedProps, emits, forwarded, portalTarget, props, offrePortalTargetKey

### Community 50 - "Список вариантов"
Cohesion: 0.25
Nodes (7): src_components_ui_select_index_selectscrolldownbutton, src_components_ui_select_index_selectscrollupbutton, delegatedProps, emits, forwarded, portalTarget, props

### Community 51 - "Метки карты"
Cohesion: 0.25
Nodes (7): src_offre_components_results_icons_map_marker_default, src_offre_components_results_icons_map_marker_elite, src_offre_components_results_icons_map_marker_family, hasPriceLabel, markerIconSrc, Props, showPriceSkeleton

### Community 52 - "Поток данных"
Cohesion: 0.43
Nodes (7): B2C API and API client, Offre widget controller, Hotel, departure, region, and timeframe filters, Offer list and map UI, Products cache and region accumulation, Products query and data lifecycle, Filters and directories load before offer search

### Community 53 - "Стили кнопки"
Cohesion: 0.57
Nodes (5): Props, buttonBaseClass, buttonSizeClasses, buttonVariantClasses, buttonVariantTones

### Community 54 - "Всплывающие панели"
Cohesion: 0.29
Nodes (4): emits, forwarded, props, props

### Community 55 - "Состояния результатов"
Cohesion: 0.29
Nodes (5): notice, props, ResultsStateDescriptor, NoticeVariant, Props

### Community 57 - "Формы числительных"
Cohesion: 0.43
Nodes (5): pluralizeRussianByCount(), RussianPluralForms, useOffreRussianNumerals(), formatAdultsCountLabel(), formatChildAgeLabel()

### Community 58 - "Команды проекта"
Cohesion: 0.33
Nodes (6): scripts, build, dev:monkey, postbuild, test, typecheck

### Community 59 - "Стили значков"
Cohesion: 0.47
Nodes (4): delegatedProps, props, badgeBaseClass, badgeVariantClasses

### Community 60 - "Параллельные запросы"
Cohesion: 0.53
Nodes (3): runConcurrentSettledTasks(), worker(), runConcurrentTasks()

### Community 61 - "Центр карты"
Cohesion: 0.47
Nodes (4): getLocationFromBoundsMock, MapLocationPoint, useOffreMapLocation(), buildMapPointsLocationKey()

### Community 62 - "Состояние карточки"
Cohesion: 0.53
Nodes (4): createProduct(), createState(), hotelOfferMocks, useOffreOfferCardState()

### Community 63 - "Настройки TypeScript"
Cohesion: 0.33
Nodes (5): compilerOptions, baseUrl, paths, files, references

### Community 64 - "Загрузчик CDN"
Cohesion: 0.50
Nodes (3): hostReactAppReady(), load(), loadScript()

### Community 66 - "Эмблема Family Club"
Cohesion: 0.60
Nodes (5): Coral Family Club shield asset, Coral Family Club brand palette, Light blue badge background, Blue yellow red typography, Coral Family Club wordmark

### Community 67 - "Метка Elite"
Cohesion: 0.60
Nodes (5): High-contrast map marker styling, Geographic result location, Black map pin with circular center, Elite or premium result, Search results map

### Community 68 - "Семейная метка"
Cohesion: 0.60
Nodes (5): Geographic result location, Pink-to-gold gradient map pin with circular center, Family result category, Search results map, Warm pink and gold category styling

### Community 69 - "Счётчик гостей"
Cohesion: 0.60
Nodes (4): decrement(), emit, increment(), Props

### Community 70 - "Переопределения зависимостей"
Cohesion: 0.50
Nodes (4): overrides, postcss-url, ws, minimatch

### Community 72 - "Метка местоположения"
Cohesion: 0.50
Nodes (4): Circular marker center, Geographic location, Blue location pin, Default map marker SVG asset

## Knowledge Gaps
- **332 isolated node(s):** `CityDictionaryEntry`, `CityFieldName`, `B2CHotelImage`, `B2COfferRoomPassenger`, `B2CAdditionalFilterValue` (+327 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 446 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vue` connect `Контроллер виджета` to `Создание приложения`, `Кеш результатов`, `Панель фильтров`, `Позиционирование карты`, `Состав гостей`, `Поиск предложений`, `Стоимость предложения`, `Цены на карте`, `Карточка предложения`, `Состояние карты`, `Зависимости виджета`, `Программа CoralBonus`, `Выбор значения`, `Цены отеля`, `Выбор на карте`, `Тип тура`, `Тесты поиска`, `Баннер кешбэка`, `Отели на карте`, `Корневой компонент`, `Навигация регионов`, `Панель цен`, `Список вариантов`, `Метки карты`, `Стили кнопки`, `Состояния результатов`, `Стили значков`, `Состояние карточки`, `Тесты кеша`, `Данные предложений`?**
  _High betweenness centrality (0.262) - this node is a cross-community bridge._
- **Why does `vitest` connect `Контроллер виджета` to `Создание приложения`, `Выбор на карте`, `Тесты кеша`, `Монтирование виджета`, `Тесты поиска`, `Данные предложений`, `Корневой компонент`, `Поиск предложений`, `Стоимость предложения`, `Цены на карте`, `Транспорт API`, `Состояние карты`, `Хранение запросов`, `Состояние карточки`, `Зависимости виджета`, `Программа CoralBonus`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Инструменты разработки` to `Зависимости виджета`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **What connects `CityDictionaryEntry`, `CityFieldName`, `B2CHotelImage` to the rest of the system?**
  _332 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Контроллер виджета` be split into smaller, more focused modules?**
  _Cohesion score 0.05052125100240577 - nodes in this community are weakly interconnected._
- **Should `Создание приложения` be split into smaller, more focused modules?**
  _Cohesion score 0.06414565826330532 - nodes in this community are weakly interconnected._
- **Should `Монтирование виджета` be split into smaller, more focused modules?**
  _Cohesion score 0.06862745098039216 - nodes in this community are weakly interconnected._