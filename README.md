# ByteBank Finance

English | [Português](README.pt-BR.md)

A personal finance web app for a fictional bank: balance, transactions, transfers and investments. This is a course project for the Tech Challenge of the FIAP postgraduate programme in Front End Engineering (Pós Tech). It has no backend and no real money: all financial data is randomly generated in the browser.

**Live demo:** https://tech-challenge-kou1.vercel.app

The demo is in Brazilian Portuguese. Accounts exist only in your browser, so sign up with made-up details.

## Screenshots

Taken from a local run with generated data.

![Dashboard with balance, latest transactions, monthly income and expenses, a balance line chart and a pie chart of spending by category](docs/img/dashboard.png)

| Transactions | Edit transaction |
|---|---|
| ![Transactions page with search, type, category and date filters above a list with view, edit and delete buttons](docs/img/transactions.png) | ![Edit dialog with description, type, category, amount, date and a file attachment area](docs/img/edit-transaction.png) |

## Main features

- **Dashboard:** balance, latest transactions, monthly summary and charts. Users can choose which widgets to show, and the choice is saved in `localStorage`.
- **Transactions:** search, filters by type, category and date, infinite scroll in blocks of 20, and view, edit and delete.
- **Editing:** validation, category suggestions from keywords in the description, and an image or PDF attachment of up to 5 MB, kept only in memory.
- **Transfers:** PIX (Brazil's instant payment system) and bank transfer forms with a currency mask. Each transfer is added to the transactions as an expense.
- **Investments:** summary, distribution by type and evolution charts.

## Technical decisions

- **Feature modules.** Each area lives in `src/modules` with its own container, components and hooks. Next.js routes stay thin and only render the module.
- **Data access behind an interface.** Transactions load through a use case and a repository interface. The only implementation generates data with Faker, so a real API could replace it without changing the screens.
- **Financial rules outside React.** Balance and history calculations are in a plain service, `src/lib/domain/services/transaction-financial.service.ts`.
- **React Context for state.** Transactions, authentication, modals, toasts and dashboard widgets each have their own context.
- **Own design system.** Buttons, inputs, cards, modals, toasts and other components are in `src/components/ui`, styled with Tailwind CSS.
- **Prepared for microfrontends.** The Webpack config has an optional Module Federation setup, enabled with `ENABLE_MODULE_FEDERATION=true`. No remote app exists: every module runs from this repository.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, Faker, IndexedDB, Vitest, Playwright, Docker and Vercel.

## How to run

You need Node.js 20.9 or later.

```bash
git clone https://github.com/moraesvictor/bytebank-finance.git
cd bytebank-finance
npm ci
npm run dev
```

Open http://localhost:3000, choose "Abrir minha conta" to create a local account, then log in with "Já tenho conta".

For a production build, use `npm run build` and `npm start`. To use Docker instead, run `docker compose up -d --build`.

## Structure

```
src/
  app/             routes: (public) home and (private) pages
  modules/         dashboard, transactions, transfers, investments, home
  components/ui/   design system
  lib/
    domain/          repository interface and financial calculations
    application/     use cases
    infrastructure/  repository that generates the data
    faker/           data factories
    indexedDb/       simulated authentication
  middleware.ts    route redirects and security headers
e2e/               end-to-end tests
docs/              Docker, Vercel and security guides (Portuguese)
```

## Tests

Unit tests use Vitest and Testing Library. They cover the financial calculations, the currency, date and validation helpers, the investment totals, the dashboard widgets and the edit form.

End-to-end tests use Playwright on Chromium. They cover sign up and login, the session after a reload, transfers, editing and deleting transactions, investments and widgets. They also check the main screens with axe against WCAG 2.2 A and AA.

The unit tests need Node.js 22.22.2 or later (22.x) or 24.15 or later (24.x).

```bash
npm run lint
npm run typecheck
npm test

npx playwright install chromium
npm run build
npm run test:e2e
```

The end-to-end tests start the production build on port 3187. Set `E2E_PORT` to use another one. GitHub Actions runs all of these checks on every pull request and on every push to `main`.

## Known limitations

- Authentication is simulated in the browser and does not protect real data.
- Transactions are generated again on every page load, so edits and transfers are lost.
- Recoil is installed and has atoms defined, but no screen uses them.

## Licence

[MIT](LICENSE)
