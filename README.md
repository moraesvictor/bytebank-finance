# Tech Challenge Financial (ByteBank)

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

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts, Faker, IndexedDB, Docker and Vercel.

## How to run

You need Node.js 20.9 or later.

```bash
git clone https://github.com/moraesvictor/tech-challenge.git
cd tech-challenge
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
docs/              Docker, Vercel and security guides (Portuguese)
```

## Tests

There are no automated tests. TypeScript is checked during `npm run build`.

## Known limitations

- Authentication is simulated in the browser and does not protect real data.
- Transactions are generated again on every page load, so edits and transfers are lost.
- Reloading a private page sends the user back to the home page to log in again.
- The investment summary and charts each generate their own data, so their totals do not match.
- Some dashboard widgets appear only in pairs: hiding the balance card also hides the statement, and the same applies to the two charts.
- Recoil is installed and has atoms defined, but no screen uses them.
- `npm run lint` currently fails because of an ESLint configuration error.

## Licence

[MIT](LICENSE)
