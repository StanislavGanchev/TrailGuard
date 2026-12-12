# TrailGuard
Мобилно приложение за Android за безопасност на участниците в планински състезания.
Дипломна работа в ТУЕС, специалност „Системно програмиране“.
Пълната спецификация е в docs/specification.md. Изпълнявай само точката, която ти е дадена.
Целта е възможно най-простото решение, което работи и което авторът може да обясни на защитата.

## Стек
- Expo SDK 58 (React Native) с Expo Router и TypeScript в strict режим
- Supabase: PostgreSQL и Auth (имейл за организатори, анонимен вход за доброволци)
- @rnmapbox/maps (изисква development build; не работи в Expo Go)
- expo-sqlite, expo-crypto, @react-native-community/netinfo, fast-xml-parser
- Тестове: Jest (jest-expo)

## Структура
- app/sign-in.tsx, app/(organizer)/, app/(volunteer)/ — екраните
- src/data/ — единственото място, което вика Supabase или SQLite
- src/gpx/ — чисти функции за GPX; src/sync/ — изпращането на записите
- src/components/ — общи елементи на интерфейса
- supabase/migrations/ — базата; docs/ — спецификацията

## Правила
- Без излишни абстракции и библиотеки. Нова библиотека само с обяснение защо.
- Екраните не викат Supabase или SQLite директно, а само функции от src/data и src/sync.
- src/gpx и логиката в src/sync са чисти функции с Jest тестове.
- Всяка промяна по базата е нова миграция. Не редактирай пусната миграция.
- RLS е включен на всяка таблица. service_role никога не влиза в приложението.
- Интерфейсът и коментарите са на български.
- Грешките към потребителя минават през toBgMessage (src/data/errors.ts).
- Проектът е на Expo SDK 58. Преди код с Expo API провери документацията за тази версия (https://docs.expo.dev/versions/v58.0.0/), а не по памет.
- Пакети с нативен код се добавят с npx expo install, не с npm i. Импортите от src/ са с alias @/ (например @/data/supabase).
- Преди „готово“: npm run typecheck, npm run lint и npm test.

## Команди
- npx expo run:android · npx supabase start · npx supabase db reset
- npm test · npm run typecheck · npm run lint · npm run db:types
