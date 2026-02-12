# Baseline Backend

Analytics engine for marketing health and reporting.

## Tech Stack
- **Node.js**: LTS
- **Fastify**: High-performance web framework
- **Zod**: Schema validation
- **dayjs**: Date manipulation
- **xlsx/csv-parse**: File processing

## Project Structure
- `src/app.js`: Application setup and plugin registration.
- `src/server.js`: Server entry point.
- `src/routes/`: API endpoint definitions.
- `src/controllers/`: Request handling logic.
- `src/services/`: Core business logic (File, Parser, Normalize, Metrics, Lag).

## Core API Endpoints

### 1. File Uploads
- `POST /upload/spend`: Upload CSV/XLSX spend data.
- `POST /upload/outcome`: Upload CSV/XLSX outcome data.
  - *Headers*: `x-client-id` (optional, defaults to `default-client`)

### 2. Column Mapping
- `POST /mapping/apply`: Map raw columns to canonical schema.
  - *Body*: `{ clientId, fileType, mapping, fileName }`

### 3. Metrics
- `GET /metrics/summary`: Overall MER and status.
- `GET /metrics/trends`: Daily spend vs outcome aggregates.
- `GET /metrics/lag`: Time-lag shifted data for exploratory analysis.
- `GET /metrics/mix`: Spend breakdown by channel.
- `GET /metrics/saturation`: Spend vs Outcome scatter data.

### 4. Client Actions
- `POST /clients/:id/actions`: Add manual annotations.
- `GET /clients/:id/actions`: Retrieve client actions.

## Getting Started
1. `npm install`
2. `npm run dev`

## Normalization Rules
Spend Schema (Fixed):
- `date` (ISOString)
- `meta_spend` (number)
- `google_spend` (number)
- `other_spend` (number)

Outcome Schema (Fixed):
- `date` (ISOString)
- `orders` (number)
- `revenue` (number)
