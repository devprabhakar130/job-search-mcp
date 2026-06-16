# Job Search MCP

A production-ready Model Context Protocol (MCP) server built with TypeScript that aggregates live job listings from multiple providers, normalizes and deduplicates results, applies relevance and freshness ranking, and exposes a single MCP tool for AI assistants such as Claude Desktop.

## Overview

Job Search MCP enables AI assistants to search live job opportunities through a unified interface instead of relying on static web searches. The server fetches jobs from supported providers, processes the data through a deterministic pipeline, and returns clean, structured results.

### Key Capabilities

* Live job search via MCP
* Multi-provider aggregation
* Concurrent provider execution
* Job normalization across providers
* Duplicate detection and removal
* Freshness and relevance filtering
* Deterministic ranking
* Structured metadata reporting
* Strict TypeScript architecture
* Unit tested with Vitest

---

## Supported Providers

| Provider | Status      |
| -------- | ----------- |
| Adzuna   | ✅ Supported |
| JSearch  | ✅ Supported |

The architecture allows additional providers to be added with minimal changes through the provider interface system.

---

## MCP Tool

### search_jobs

Search for jobs using a query and optional location.

#### Input

```json
{
  "query": "backend engineer",
  "location": "India"
}
```

#### Example Output

```json
{
  "jobs": [
    {
      "title": "Backend Engineer - [Golang]",
      "company": "InCommon",
      "location": "India",
      "posted_date": "2026-06-14",
      "apply_url": "https://example.com/job",
      "source": "adzuna"
    }
  ],
  "metadata": {
    "total_raw_results": 25,
    "total_normalized_results": 25,
    "total_deduplicated_results": 25,
    "total_filtered_results": 8,
    "total_returned": 8,
    "providers_queried": [
      "adzuna"
    ],
    "provider_errors": []
  }
}
```

---

## Processing Pipeline

```text
Providers
    ↓
Normalization
    ↓
Deduplication
    ↓
Filtering
    ↓
Ranking
    ↓
MCP Response
```

### 1. Provider Aggregation

Providers are queried concurrently using:

```ts
Promise.allSettled(...)
```

This ensures one provider failure does not impact successful providers.

### 2. Normalization

Provider-specific payloads are converted into a unified job schema.

### 3. Deduplication

Duplicate jobs across providers are detected and removed.

### 4. Filtering

Jobs are filtered based on:

* Missing required fields
* Invalid URLs
* Stale posting dates
* Query/location relevance

### 5. Ranking

Jobs are ranked using:

* Query relevance
* Title matching
* Freshness of posting date

---

## Project Structure

```text
src/
├── config/
├── errors/
├── interfaces/
├── logging/
├── mcp/
├── models/
├── providers/
│   ├── adzuna/
│   └── jsearch/
├── services/
│   └── normalization/
└── utils/

tests/
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/your-username/job-search-mcp.git
cd job-search-mcp
```

### Install Dependencies

```bash
npm install
```

### Configure Environment

```bash
cp .env.example .env
```

Fill in provider credentials.

### Build

```bash
npm run build
```

### Run Tests

```bash
npm test
```

### Start Server

```bash
npm start
```

---

## Environment Variables

| Variable                 | Description                       |
| ------------------------ | --------------------------------- |
| LOG_LEVEL                | Logging level                     |
| PROVIDER_TIMEOUT_MS      | Provider timeout in milliseconds  |
| MAX_RESULTS_PER_PROVIDER | Maximum jobs fetched per provider |
| MAX_RETURNED_JOBS        | Maximum jobs returned             |
| STALE_JOB_MAX_AGE_DAYS   | Maximum allowed posting age       |
| ENABLE_ADZUNA            | Enable Adzuna provider            |
| ADZUNA_COUNTRY           | Adzuna country code               |
| ADZUNA_APP_ID            | Adzuna application ID             |
| ADZUNA_APP_KEY           | Adzuna application key            |
| ENABLE_JSEARCH           | Enable JSearch provider           |
| JSEARCH_API_KEY          | RapidAPI key                      |

---

## Docker

### Build Image

```bash
docker build -t job-search-mcp .
```

### Run Container

```bash
docker run --env-file .env job-search-mcp
```

---

## Technology Stack

* TypeScript
* Node.js
* Model Context Protocol (MCP)
* Zod
* Pino
* Vitest
* Docker

---

## Architecture Principles

* Interface-driven design
* Dependency inversion
* Provider isolation
* Deterministic processing
* Fault-tolerant provider execution
* Strong runtime validation
* Production-ready logging

---

## Example Claude Desktop Integration

```text
User:
Show me backend engineer jobs in India

Claude:
✓ Calls search_jobs MCP tool
✓ Retrieves live jobs from Adzuna/JSearch
✓ Returns ranked and formatted job listings
```

---

## Future Enhancements

* Additional job providers
* Salary normalization
* Remote-job prioritization
* Skills extraction
* Experience-level filtering
* Caching layer
* Provider analytics

---

## License

MIT License
