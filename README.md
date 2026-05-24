# Crypto Transaction Reconciliation Engine

A full-stack web application designed to reconcile cryptocurrency transactions from two distinct sources: a personal user ledger and an exchange ledger. The engine identifies matching trades, flags dirty data, and isolates unmatched records with configurable tolerances.

## Features

- **Automated Data Normalization:** Standardizes varying asset tickers (e.g., `bitcoin` to `BTC`) and aligns transaction perspectives (e.g., user `TRANSFER_OUT` to exchange `TRANSFER_IN`).
- **Configurable Matching Logic:** Uses a time tolerance window (default: 5 minutes) and a quantity delta (default: 1%) to confidently link corresponding transactions.
- **Data Validation:** Actively identifies and flags invalid data (such as missing timestamps or negative quantities) to prevent them from corrupting the matching logic.
- **Duplicate Prevention:** Ensures that duplicate rows in one ledger are not incorrectly assigned to a single row in the counterpart ledger.
- **Zero-Config Local Database:** Uses an in-memory MongoDB instance (`mongodb-memory-server`) to seamlessly boot up and persist data locally without requiring external database connections or configuration.
- **Premium Frontend Dashboard:** Provides a sleek, glassmorphic UI built with Next.js, Tailwind CSS, and Framer Motion for uploading files and reviewing categorized reports.

## Technology Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS, Framer Motion
- **Backend:** Next.js API Routes, Node.js
- **Database:** MongoDB (In-Memory), Mongoose
- **Data Parsing:** PapaParse

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

1. Clone the repository and navigate into the directory.
2. Install the dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

*Note: The application automatically provisions a local in-memory MongoDB instance on startup. No `.env` configuration is required.*

## Architecture & Logic Flow

1. **Parse Phase (`parser.ts`)**
   Reads the incoming CSV data and parses it into structured JSON objects.

2. **Normalize Phase (`normalizer.ts`)**
   Filters columns regardless of casing (e.g., `Time`, `date`, `Timestamp`), standardizes the types, normalizes asset tickers, and checks for data integrity.

3. **Match Phase (`matcher.ts`)**
   Executes an algorithmic pass over the normalized arrays. It ensures exact matches on Asset and Type, while allowing slight tolerances for Timestamp and Quantity. If a pair is found, they are permanently linked.

## API Reference

### `POST /api/reconcile`
Accepts `multipart/form-data` containing two files: `userCsv` and `exchangeCsv`. Processes the reconciliation engine and returns a `reportId`.

### `GET /api/report/:id`
Returns the full reconciliation report, including the high-level summary counts and the complete array of categorized transactions.

### `GET /api/report/:id/summary`
Returns only the high-level summary counts (Matched, Conflicting, Unmatched User, Unmatched Exchange, Flagged).

### `GET /api/report/:id/unmatched`
Returns an array consisting only of the unmatched transactions from both the user and exchange perspectives.
