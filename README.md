# Offre Widget Vite

Встраиваемый Vue-виджет для подборки офферов Coral и Sunmar.
Проект собирает IIFE-виджет, который встраивается на страницу через `script[type="application/json"][data-offre-vue-test]`, читает payload с настройками и списком отелей, загружает данные с B2C API и показывает отфильтрованные офферы списком или на карте. В списке доступны переключение «тур / только отель» и пагинация.

Карта архитектуры — [PROJECT_GRAPH.md](./PROJECT_GRAPH.md). Граф связей — [отчёт Graphify](./graphify-out/GRAPH_REPORT.md) и [интерактивный HTML](./graphify-out/graph.html).

## Что здесь важно

- Общий runtime один для Coral и Sunmar.
- Бренд влияет в основном на тему и отдельные UI-детали, а не на отдельную бизнес-логику.
- Основная feature-логика живёт в `src/offre`.
- Виджет работает как embed: хост-страница передаёт сырой payload, bootstrap его санитизирует, app-слой нормализует в runtime-contract, а дальше feature-слой работает уже с приведёнными данными.

## Архитектурные правила

- `src/widget` — embed/runtime boundary: поиск JSON payload, mount/unmount, работа с DOM-хостом.
- `src/app` — composition root: создание Vue app, plugins, query client, theme/runtime wiring.
- `src/offre` — вся feature- и domain-логика виджета.
- `src/lib` — низкоуровневые общие утилиты без доменной привязки.
- `src/components/ui` — canonical UI root для shadcn и всех базовых UI-примитивов; импорты идут через `@/components/ui/...`.

## Быстрый старт

Для локальной разработки используйте Node.js 22.12+ из ветки 22.x или Node.js 24 LTS и npm из его комплекта.

- `npm ci` — установка зависимостей по `package-lock.json`. После изменения зависимостей используйте `npm install` для обновления lock-файла.
- `npm run dev:monkey` — запуск dev-сервера. Vite открывает страницу установки userscript для Tampermonkey. По умолчанию он работает на страницах `www.coral.ru/monkey/*` и `www.sunmar.ru/monkey/*`.
- `npm run typecheck` — проверка TypeScript.
- `npm test` — запуск Vitest.
- `npm run build` — проверка типов и production-сборка виджета.

## Переменные окружения

- `VITE_YMAPS_API_KEY` — ключ Yandex Maps для map-view
- `VITE_MONKEY_MATCH` — список масок страниц для userscript через запятую
- `VITE_MONKEY_TARGET` — CSS-селектор контейнера для dev-userscript, по умолчанию `#__next > div`

## Как виджет монтируется

Payload передаётся через JSON-скрипт:

```html
<script type="application/json" data-offre-vue-test>
  {
    "brand": "coral",
    "options": {},
    "hotels": [123, 456]
  }
</script>
```

После подключения сборки и появления JSON в DOM вызовите `window.OffreWidget.bootstrap()`. Для управления отдельным экземпляром доступны `window.OffreWidget.mount(scriptElement)` и `window.OffreWidget.unmount(scriptElement)`. Bootstrap и санитизация payload реализованы в [src/widget/entry.ts](./src/widget/entry.ts).

## Карта ключевых файлов

### Вход и bootstrap

- [src/widget/entry.ts](./src/widget/entry.ts) — главный entrypoint embed-виджета: поиск JSON-скриптов, parsing/sanitize payload, mount/unmount.
- [src/app/create-offre-widget-app.ts](./src/app/create-offre-widget-app.ts) — composition root: runtime payload normalization, создание Vue app, QueryClient, plugins/directives, подключение темы бренда.
- [src/monkey/dev.ts](./src/monkey/dev.ts) — dev userscript для проверки на живом сайте.

### Входные данные

- [src/widget/types.ts](./src/widget/types.ts) — контракт payload виджета.
- [src/offre/lib/payload.ts](./src/offre/lib/payload.ts) — sanitize/normalize helpers для payload, `options` и `hotels`, плюс сборка runtime payload.
- [src/monkey/examples.html](./src/monkey/examples.html) — разметка стенда и примеры конфигураций для `npm run dev:monkey`. Для нового виджета добавьте блок `<script type="application/json" data-offre-vue-test>` с валидным JSON. Без поля `brand` виджет определяет бренд по домену страницы.
- [src/monkey/dev.ts](./src/monkey/dev.ts) — импортирует HTML через `?raw`, вставляет его в контейнер на странице и запускает виджеты.

### UI слой

- `src/components/ui/*` — source of truth для всех UI primitives и shadcn-компонентов.
- В feature-коде используем путь shadcn-конфига: `@/components/ui/*`.

### Данные и API

- [src/offre/api.ts](./src/offre/api.ts) — публичные функции и типы B2C API. HTTP-запросы выполняет [api-client.ts](./src/offre/api-client.ts).
- [src/offre/query.ts](./src/offre/query.ts) — query keys, TTL config и persistence query-кэша.

### Фильтры и список

- [src/offre/components/OffreWidgetRoot/OffreWidgetRoot.vue](./src/offre/components/OffreWidgetRoot/OffreWidgetRoot.vue) — корневой контейнер feature-модуля: sticky navigation, состояние списка, loading/error/empty, пагинация.
- [src/offre/composables/useOffreFiltersQueryState.ts](./src/offre/composables/useOffreFiltersQueryState.ts) — orchestration фильтров, departures, hotels info, region/timeframe state.
- [src/offre/lib/filter-state.ts](./src/offre/lib/filter-state.ts) — чистые helper-функции для сборки region/departure/timeframe options и фильтрации отелей.
- [src/offre/composables/useOffreProductsQuery.ts](./src/offre/composables/useOffreProductsQuery.ts) — основной batched query списка офферов.
- [src/offre/lib/search-criterias.ts](./src/offre/lib/search-criterias.ts) — сборка search criterias для пакетных и only-hotel запросов.
- [src/offre/composables/useOffreWidgetListState.ts](./src/offre/composables/useOffreWidgetListState.ts) — view mode, пагинация, `tourTypeByHotelId`.

### Карта

- [OffreMapView.vue](./src/offre/components/results/OffreMapView/OffreMapView.vue) — отображение офферов на Яндекс Картах.
- [useOffreMapViewState.ts](./src/offre/composables/useOffreMapViewState.ts) — состояние карты и выбранного отеля.

### Карточка оффера

- [src/offre/components/results/OffreOfferCard/OffreOfferCard.vue](./src/offre/components/results/OffreOfferCard/OffreOfferCard.vue) — контейнер карточки.
- [src/offre/components/results/OffreOfferPricingPanel/OffreOfferPricingPanel.vue](./src/offre/components/results/OffreOfferPricingPanel/OffreOfferPricingPanel.vue) — правая pricing-колонка.
- [src/offre/components/results/OffreOfferTerms/OffreOfferTerms.vue](./src/offre/components/results/OffreOfferTerms/OffreOfferTerms.vue) — термы с иконками.
- [src/offre/components/results/OffreCashbackPopover/OffreCashbackPopover.vue](./src/offre/components/results/OffreCashbackPopover/OffreCashbackPopover.vue) — popover CoralBonus.
- [src/offre/components/results/OffreCashbackBanner/OffreCashbackBanner.vue](./src/offre/components/results/OffreCashbackBanner/OffreCashbackBanner.vue) — баннер cashback.
- [src/offre/composables/useOffreOfferCard.ts](./src/offre/composables/useOffreOfferCard.ts) — orchestration данных карточки.
- [src/offre/composables/useOffreOfferPricing.ts](./src/offre/composables/useOffreOfferPricing.ts) — расчёт цены, old price, discount и подписи.
- [src/offre/composables/useOffreOfferTerms.ts](./src/offre/composables/useOffreOfferTerms.ts) — сборка термов карточки.
- [src/offre/composables/useHotelOfferQuery.ts](./src/offre/composables/useHotelOfferQuery.ts) — запрос `только отель` для карточки.
- [src/offre/lib/product-offer.ts](./src/offre/lib/product-offer.ts) — форматирование цены, дат, ссылок и подписей.

### CoralBonus

- [src/offre/lib/coral-bonus.ts](./src/offre/lib/coral-bonus.ts) — загрузка внешнего bonus-script и нормализация ответа.
- [src/offre/composables/useCoralBonus.ts](./src/offre/composables/useCoralBonus.ts) — расчёт cashback для карточки.

### Навигация и controls

- [src/offre/components/RegionTabsNav/RegionTabsNav.vue](./src/offre/components/RegionTabsNav/RegionTabsNav.vue) — tabs регионов.
- [src/offre/components/OffreControls/OffreControls.vue](./src/offre/components/OffreControls/OffreControls.vue) — строка controls в navigation.
- [src/offre/components/CitySelect/CitySelect.vue](./src/offre/components/CitySelect/CitySelect.vue) — выбор города вылета.
- [src/offre/components/MonthSelect/MonthSelect.vue](./src/offre/components/MonthSelect/MonthSelect.vue) — выбор месяца.
- [src/offre/components/ViewModeSwitch/ViewModeSwitch.vue](./src/offre/components/ViewModeSwitch/ViewModeSwitch.vue) — переключение список/карта.
- [src/offre/components/results/OffreOfferGuestsControl/OffreOfferGuestsControl.vue](./src/offre/components/results/OffreOfferGuestsControl/OffreOfferGuestsControl.vue) — глобальный control выбора туристов в navigation.

### Skeleton / loading UI

- [src/offre/components/RegionTabsNavSkeleton/RegionTabsNavSkeleton.vue](./src/offre/components/RegionTabsNavSkeleton/RegionTabsNavSkeleton.vue)
- [src/offre/components/results/OffreOfferCardSkeleton/OffreOfferCardSkeleton.vue](./src/offre/components/results/OffreOfferCardSkeleton/OffreOfferCardSkeleton.vue)
- [src/offre/components/results/OffreOffersListSkeleton/OffreOffersListSkeleton.vue](./src/offre/components/results/OffreOffersListSkeleton/OffreOffersListSkeleton.vue)

### Темы и стили

- [src/styles/style.css](./src/styles/style.css) — глобальные переменные, theme tokens и offre-specific tokens.
- [src/brands/coral.css](./src/brands/coral.css) — тема Coral.
- [src/brands/sunmar.css](./src/brands/sunmar.css) — тема Sunmar.

## Production build

Команда `npm run build` создаёт два файла с общей версией. Пример первой сборки

- `dist/offre-widget-v2-1.js`
- `dist/offre-widget-v2-1.css`

Vite сохраняет последнюю версию в локальном файле `.build-version` вне Git. Следующая сборка получит версию `v2-2`. Для смены мажорной версии измените `widgetMajor` в `vite.config.ts`. Нумерация начнётся с 1. В новой копии проекта перед сборкой укажите в `.build-version` последнюю использованную версию, чтобы избежать повторения имён на CDN.

После публикации обновите оба URL в `loader.js` вручную. Перед выполнением IIFE-скрипта нужны CSS и Vue 3 в `window.Vue`.

## Замечания для разработки

- Если меняется payload-контракт, сначала смотреть [src/widget/types.ts](./src/widget/types.ts), [src/widget/entry.ts](./src/widget/entry.ts) и [src/offre/lib/payload.ts](./src/offre/lib/payload.ts).
- Если меняется логика запросов, сначала смотреть [src/offre/lib/search-criterias.ts](./src/offre/lib/search-criterias.ts), [src/offre/composables/useOffreProductsQuery.ts](./src/offre/composables/useOffreProductsQuery.ts) и [src/offre/composables/useHotelOfferQuery.ts](./src/offre/composables/useHotelOfferQuery.ts).
- Если меняется UI карточки, входные точки — [src/offre/components/results/OffreOfferCard/OffreOfferCard.vue](./src/offre/components/results/OffreOfferCard/OffreOfferCard.vue) и [src/offre/composables/useOffreOfferCard.ts](./src/offre/composables/useOffreOfferCard.ts).
- Если меняется navigation/filter UX, входные точки — [src/offre/components/OffreWidgetRoot/OffreWidgetRoot.vue](./src/offre/components/OffreWidgetRoot/OffreWidgetRoot.vue), [src/offre/components/OffreControls/OffreControls.vue](./src/offre/components/OffreControls/OffreControls.vue) и [src/offre/composables/useOffreFiltersQueryState.ts](./src/offre/composables/useOffreFiltersQueryState.ts).
