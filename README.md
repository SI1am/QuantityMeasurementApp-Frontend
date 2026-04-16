# QM Frontend

A lightweight Angular 21 frontend for quantity conversion, operations, history tracking, and authenticated user sessions.

## Overview

This repository contains a standalone Angular application built with Angular 21 and TypeScript 5.9. The UI provides:

- Unit conversion across length, weight, volume, and temperature
- Quantity operations (add, subtract, multiply, divide, compare)
- Operation history with filtering by measurement type and operation
- Authentication modal for login/signup with local storage persistence

The app uses Angular standalone components, signals, reactive forms, router-based navigation, and HTTP services.

## Features

- `Converter` page for converting units within a measurement type
- `Operations` page for quantity math and comparison operations
- `History` page for listing and filtering saved operations
- `Auth` modal with login/signup support
- Backend integration via REST API calls to `http://localhost:8080`

## Project structure

- `src/app/app.ts` — root standalone component and UI shell
- `src/app/app.routes.ts` — router configuration for `/converter`, `/operations`, `/history`
- `src/app/app.config.ts` — application providers for routing and HTTP client
- `src/app/components/converter/converter.component.ts` — unit converter UI
- `src/app/components/operations/operations.component.ts` — quantity operations UI
- `src/app/components/history/history.component.ts` — operation history UI
- `src/app/services/auth.service.ts` — authentication logic and token storage
- `src/app/services/quantity.service.ts` — REST API wrappers for conversion and history
- `src/app/models/quantity.model.ts` — DTO definitions and supported units
- `src/app/models/auth.model.ts` — authentication request/response models

## Requirements

- Node.js 18+ (recommended)
- npm 11+ as the package manager
- Angular CLI 21-compatible tooling

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm start
```

3. Open the app in your browser:

```text
http://localhost:4200
```

## Backend integration

This frontend expects a backend API at `http://localhost:8080`.

- Authentication endpoints in `src/app/services/auth.service.ts`
- Quantity/operation endpoints in `src/app/services/quantity.service.ts`

If your backend runs on a different host or port, update the `API_URL` values in those services.

## Available scripts

- `npm start` — launch the Angular dev server
- `npm run build` — build the production bundle
- `npm run watch` — build continuously in development mode
- `npm test` — run unit tests

## Notes

- The app currently uses standard Angular forms and standalone component imports.
- Operation history is loaded from the backend via `QuantityService`.
- Temperature operations are restricted in the UI to prevent invalid math operations.

## Troubleshooting


- If HTTP calls fail, verify the backend is running and reachable at `http://localhost:8080`
- If login/signup fails, check browser console errors and backend auth endpoints
- For routing issues, confirm Angular is serving `src/main.ts` and `app.routes.ts` is configured correctly
