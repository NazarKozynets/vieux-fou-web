# Vieux Fou Quiet Header and Gothic Icons Implementation Plan

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](../../README.md); verify behavior against source. Original dated content follows.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Убрать из общей витрины поиск в шапке, обещания об ассортименте и доставке; внедрить узнаваемый готический набор иконок после выбора эскиза.

**Architecture:** Сохранить текущие React-компоненты и состояния. Общие SVG живут в shared/ui, выбор фактических категорий — в entities/product, каталог и шапка используют существующий i18n и HTTP-клиент. PNG эскиза служит ориентиром для SVG, не runtime-ресурсом.

**Tech Stack:** React 19, TypeScript, Vite, CSS, Vitest/Testing Library, локальные Fontsource-шрифты; новые runtime-зависимости не нужны.

**Spec:** [2026-11-01-quiet-header-gothic-icons-design.md](../specs/2026-11-01-quiet-header-gothic-icons-design.md).

## Global Constraints

- Ровно два языка: uk/en; украинский по умолчанию. Выбор языка и пользовательские состояния сохраняются.
- Публичный API, типы Product/StoreConfig и форматы корзины/избранного не меняются; сервер не требуется менять.
- Оригинальный SVG-логотип, Cormorant Garamond/Manrope, туманная палитра, CLO-рендеры и анимации старика сохраняются.
- Кнопки: цель минимум 44 × 44px. Декоративные SVG: currentColor, aria-hidden, без самостоятельного фокуса.
- Интервал фонового прохода 120 секунд и общий индикатор любых API-запросов не изменять.
- Изменения ограничить файлами задачи; не коммитить весь существующий грязный working tree.
- До выполнения подтвердить эскиз, scope категорий/поиска и способ исполнения; этот документ не является разрешением начать реализацию.

## Review Focus

1. После удаления полосы доставки может исчезнуть UK/EN: задача 1 проверяет доступный переключатель в шапке и диалогах.
2. Метаданные/«Про бренд» могут продолжать обещать футболки: задача 1 проверяет общие поверхности в обоих языках отдельно от реальных товарных карточек.
3. Каталог без футболок или с нулём товаров не должен рекламировать отсутствующую категорию: задача 2 проверяет источник категорий и пустое состояние.
4. Перенос поиска не должен сбрасывать избранное/фильтры или запирать клавиатурный фокус: задача 1 проверяет поиск из фильтров, сброс, Tab и переключение языка.
5. Готические окончания могут стать нечитаемыми иконками или потерять смысл выбранного состояния: задача 3 проверяет доступные имена, действие избранного и вид на реальных размерах.

---

## Карта файлов

| Файлы                                                                                                                          | Ответственность                                           |
| ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `src/widgets/brand/Brand.tsx`, `src/shared/i18n/LanguageSwitch.tsx`, `src/pages/storefront/StorefrontPage.tsx`                 | Шапка, перенос языка, сохранение callback-навигации       |
| `src/features/catalog/ui/CollectionIntro.tsx`, `src/widgets/brand/InfoDialog.tsx`, `src/shared/i18n/messages.ts`, `index.html` | Нейтральные общие тексты и метаданные                     |
| `src/features/catalog/ui/Collection.tsx`, `CatalogFilters.tsx`                                                                 | Поиск в раскрываемых фильтрах и сброс                     |
| `src/entities/product/model/available-categories.ts` (новый), `categories.ts`, `CategoryRail.tsx`, `CatalogFilters.tsx`        | Только фактически представленные категории                |
| `src/shared/ui/BrandIcon.tsx` (новый), текущие потребители Lucide                                                              | Единый SVG-набор                                          |
| `src/app/styles.css`, `mist-theme.css`, `commerce.css`                                                                         | Компоновка без полосы, фокус и размеры иконок             |
| `src/widgets/brand/HeaderSearch.tsx`, `HeaderSearch.test.tsx`                                                                  | Удалить после переноса поиска и покрытия нового поведения |
| `AGENTS.md`, `docs/assets.md`, `docs/languages-and-type.md`                                                                    | Актуальные правила и происхождение иконок                 |

## Task 1: Нейтральная шапка и общие тексты

**Files:** Карта выше: шапка/i18n/StorefrontPage, intro/InfoDialog, Collection/CatalogFilters, CSS, `index.html`; создать `src/widgets/brand/Brand.test.tsx`, обновить `src/pages/storefront/StorefrontLanguages.test.tsx` и `StorefrontPage.test.tsx`.

**Interfaces:**

- `HeaderProps`: оставить count/favorites/onCart/onCollection/onFavorites/onInfo; убрать config/query/onQuery, добавить `onHome: () => void` для сброса поиска и перехода к коллекции по логотипу.
- `LanguageSwitch({ compact = false }: { compact?: boolean }): ReactElement`: full сохраняет кнопки, compact использует select uk/en; общий механизм языка и метаданных сохраняется.
- `CatalogFilters` получает `query: string`, `onQuery: (value: string) => void`; состояние остаётся в StorefrontPage. На странице всё ещё один запрос/фильтрация по существующей логике.

- [ ] **Step 1: Добавить поведенческие тесты.** Для uk/en: `within(banner).queryByRole('searchbox') === null`, нет кнопки лупы и `#header-search-panel`; компактный языковой select меняет locale, document.lang и сохраняет корзину. В общем intro нет `.store-intro-description`, а hero/metadata/about не содержат `Футболки та светри` или `T-shirts and knitwear`. При config=null и при успешном ответе в шапке нет shipping-текста; в товарном диалоге реальный порог и в корзине стоимость остаются. В фильтрах есть локализованный searchbox, запрос изменяет результаты, сброс очищает его, Tab покидает поле без возврата фокуса.
- [ ] **Step 2: Запустить тесты до реализации.** `npm test -- src/widgets/brand/Brand.test.tsx src/pages/storefront/StorefrontLanguages.test.tsx src/pages/storefront/StorefrontPage.test.tsx`. Ожидается FAIL на старой шапке/копирайте.
- [ ] **Step 3: Реализовать интерфейсы.** Удалить HeaderSearch и всю store-delivery-strip вместе с CSS. На desktop язык разместить в шапке рядом с навигацией; на phone compact select занимает левый слот, центр — SVG-логотип, справа — сердце/сумка. Добавить поле поиска только в раскрываемые фильтры; включить query в полный сброс и не создавать новый state. Удалить ассортиментный подзаголовок, а общий абзац бренда заменить на `Vieux Fou — незалежний бренд. Відкрийте колекцію.` / `Vieux Fou is an independent brand. Discover the collection.` Метаданные: `Vieux Fou. Відкрийте колекцію та світ бренду.` / `Vieux Fou. Discover the collection and the world of the brand.` Не удалять сведения из конкретных товаров. Доставка остаётся в ProductDetail, ShippingProgress/CartSummary и InfoDialog delivery; навигация «Доставка» может оставаться ссылкой, без условия/порога в шапке.
- [ ] **Step 4: Повторить тесты шага 2 и существующие тесты диалогов/корзины.** Все PASS; после переноса удалить устаревший HeaderSearch.test.tsx.
- [ ] **Step 5: Сохранить отдельный commit этой задачи при выбранном пользователем способе исполнения.** Только относящиеся к задаче файлы/фрагменты; не включать предыдущую незакоммиченную работу целиком.

## Task 2: Категории из фактического каталога

**Files:** создать `src/entities/product/model/available-categories.ts` и `available-categories.test.ts`; изменить `categories.ts`, `src/features/catalog/ui/CategoryRail.tsx`, `CatalogFilters.tsx`, `Collection.tsx`; тест в `src/pages/storefront/StorefrontPage.test.tsx`.

**Interfaces:** экспортировать `CatalogCategory = { id: 'all' | Category; label: string }`; `getAvailableCategories(products: readonly Pick<Product, 'category'>[]): CatalogCategory[]` возвращает all и только представленные категории в существующем порядке. CategoryRail получает `categories: readonly CatalogCategory[]`; CatalogFilters использует тот же массив. Источник — полный products из API, не visible и не избранное.

- [ ] **Step 1: Написать тесты.** Для `[]` IDs равны `['all']`; для `[{category:'knit'}]` — `['all','knit']`; для нескольких tees/knit — `['all','tees','knit']` без дублей. Интеграционно: каталог только knit не содержит кнопки «Футболки / T-shirts»; поиск с нулём результатов не убирает реальные категории; пустой каталог показывает all и пустое состояние. Если выбранная категория отсутствует после обновления данных, эффективный выбор становится all и не оставляет ловушку пустой выдачи.
- [ ] **Step 2: Запустить** `npm test -- src/entities/product/model/available-categories.test.ts src/pages/storefront/StorefrontPage.test.tsx`; ожидается FAIL на отсутствующем helper/старом списке.
- [ ] **Step 3: Реализовать helper и потребителей.** Не выводить неизвестные категории, которых нет в текущем API-типе, и не расширять публичный контракт. Во время initial loading показывать только all; после успешного ответа строить общий список. Сброс остаётся all.
- [ ] **Step 4: Повторить тесты шага 2** и `npm test -- src/features/catalog/model/filter-products.test.ts`; все PASS.
- [ ] **Step 5: Сохранить отдельный commit** только этой задачи при выбранном способе исполнения.

## Task 3: Готический SVG-набор по выбранному эскизу

**Files:** создать `src/shared/ui/BrandIcon.tsx`, `BrandIcon.test.tsx`; заменить используемые иконки в `Brand.tsx`, `ProductCard.tsx`, `ProductDetail.tsx`, `Modal.tsx`, `Collection.tsx`, `CatalogResults.tsx`, `CartLines.tsx`, `CartSummary.tsx`, `ShippingProgress.tsx`, `EmptyCart.tsx`, `CheckoutForm.tsx`, `OrderSuccess.tsx`, `Newsletter.tsx`, `StorefrontPage.tsx`; CSS и docs/assets.md.

**Interfaces:** `BrandIconName` — union `heart | bag | filters | close | arrow-left | arrow-right | chevron-down | chevron-up | plus | minus | trash | check | ruler | mail | info | search`; `BrandIcon({ name, size = 20, filled = false, className }: { name: BrandIconName; size?: number; filled?: boolean; className?: string }): ReactElement`. SVG viewBox 0 0 24 24, currentColor, aria-hidden=true, focusable=false. `filled` меняет только состояние сердца.

- [ ] **Step 1: Добавить тесты доступности/поведения.** Кнопка с декоративным BrandIcon и aria-label сохраняет единственное доступное имя; SVG не добавляет роль img и tab stop. Интеграционно нажатие избранного меняет aria-pressed, повторное нажатие снимает выбор, перезагрузка сохраняет выбор. Изменение языка сохраняет выбор и обновляет имя кнопки. Иконка закрытия по-прежнему закрывает dialog с возвратом фокуса.
- [ ] **Step 2: Запустить** `npm test -- src/shared/ui/BrandIcon.test.tsx src/shared/ui/Modal.test.tsx src/pages/storefront/StorefrontPage.test.tsx`; ожидается FAIL до создания BrandIcon.
- [ ] **Step 3: Подготовить SVG и заменить потребителей.** Использовать эскиз 01 как ориентир, не нарезать PNG. Упростить крупные «шипы» для 16/20/24px, выровнять оптические размеры и толщину штриха. Сохранить подписи, области нажатия, состояние сердца, disabled/focus. Не добавлять mail/info/search туда, где для них нет действия. Не внедрять растровый эскиз в runtime; сохранить PNG и полный промпт в docs/design. Если после замен не останется импортов Lucide, удалить dependency и обновить lockfile; иначе оставить до завершения миграции.
- [ ] **Step 4: Повторить тесты шага 2** и визуально проверить реальный размер на тёмном фоне, в бордовой кнопке и на сером фото. Кнопки минимум 44 × 44px, без размытия при DPR 1/2 и увеличении 200%; иконки не должны терять различимость. Проверить в обычном и reduced-motion режимах.
- [ ] **Step 5: Сохранить отдельный commit** реализации и происхождения набора при выбранном способе исполнения.

## Task 4: Проверка полного пути и правила

**Files:** обновить `AGENTS.md`, `docs/languages-and-type.md`, `docs/assets.md`, при необходимости README; сохранить снимки в `D:/vieux-fou/docs/screenshots/` и результаты в новом `docs/quiet-header-verification.md`.

- [ ] **Step 1: Выполнить клиентские проверки.** `npm run lint`, `npm run typecheck`, `npm test`, `npm run check:architecture`, `npm run api:check`, `npm run format:check`, `npm run build`, `npx react-doctor@latest --verbose --scope changed` и полный scan для новых файлов. Ожидается PASS, без новых React Doctor диагностик относительно текущих 91/100 и известного backdrop-warning.
- [ ] **Step 2: Проверить браузер.** 360/390/768/1280/1440px, uk/en, загрузка/ошибка/пустой каталог/только knit; header без поиска, shipping и обещаний про виды одежды. Проверить контекстный поиск/сброс, категории, избранное, галерею, размер, корзину, форму и живое переключение языка. Пороги доставки сверить с API, отсутствие config не заменять вымышленными числами. Проверить Tab, Escape, возврат фокуса, reduced motion и отсутствие горизонтальной прокрутки. Общий loader и фоновый проход не должны регрессировать.
- [ ] **Step 3: Зафиксировать правила.** Общие тексты не перечисляют неподтверждённый ассортимент; категории основаны на API; shipping-копирайт живёт в контексте покупки; все новые иконки идут через BrandIcon. Записать источник генерации, выбранный эскиз и различие между концептом PNG и ручным SVG.
- [ ] **Step 4: Сохранить финальные phone/desktop снимки обеих локалей** и отчёт о реальных результатах; показать пользователю. После успешных проверок сохранить финальный scoped commit при выбранном способе исполнения; не публиковать и не смешивать изменения других задач.

## Self-review

Покрыты удаление поиска из шапки, нейтральные общие тексты/метаданные, контекстная доставка, фактические категории, два языка, SVG-система и регрессии покупки/анимации. Все пять Review Focus отнесены к конкретным тестам или визуальным проверкам. Backend и новый ассортимент не входят в реализацию. После выбора пользователем можно выполнять задачи по порядку; независимое внедрение PNG до выбора не требуется.
