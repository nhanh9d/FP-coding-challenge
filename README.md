# Facility Search API - Coding Challenge

## Overview

Build a RESTful API that allows users to search and filter fitness facilities. This challenge is designed to be completed within **2 hours** and focuses on API design, data handling, error handling, testing, and production-readiness considerations.

**Important:** The goal is not necessarily to finish every feature. We understand the requirements are ambitious for 2 hours, and we're most interested in seeing what you prioritise and your approach to problem-solving. We value seeing your API design decisions, code quality, and how you think about production systems. A well-structured, partially complete solution with good fundamentals is better than a rushed, fully complete one.

## Provided Assets

- `assets/facilities.json` - Sample data containing 100 fitness facilities across Sydney and Melbourne
- `assets/auth.ts` - Mock authentication utilities for token verification

## Core Requirements (MVP for 2 hours)

### 1. Search Facilities

- Create a secure endpoint to search facilities by name
- Support real-time/partial matching (e.g., searching "City" should return "City Fitness Central")
- Return facility name and address at minimum
- The API must be performant (designed to handle 100,000+ facilities efficiently)

### 2. Get Facility Details

- Create a secure endpoint to retrieve a single facility by ID
- Return all facility details including:
  - Name
  - Address
  - List of facilities/amenities
  - Location coordinates

### 3. Technical Requirements

- The project must be written in **TypeScript**
- Implement this as you would for a production system

## Stretch Goals (If you have extra time)

- Filter facilities by amenities (e.g., return only facilities with "Pool" or "Sauna")
- Add pagination support for search results
- Add health check endpoint
- Add API documentation (OpenAPI/Swagger)
- Implement rate limiting
- Add caching layer for frequently accessed data

## Getting Started

1. Review the provided assets in the `assets/` folder

2. Design your API structure:

   - What endpoints will you create?
   - What request/response formats will you use?
   - How will you structure your data?

3. Set up your project with your preferred tools and framework

4. Implement your solution

5. Document your API

## Submission

When you're ready to submit:

1. Ensure your code is well-structured and includes comments where helpful
2. Be prepared to discuss your architectural decisions and trade-offs
3. Submit your solution by either:
   - Sharing a link to a public GitHub repository, or
   - Zipping up your project folder and emailing it back to us

Good luck! We look forward to seeing what you build.

---

## Running the API

Built with NestJS 11 / TypeScript. Requires Node.js 20+.

```bash
npm install
npm run start:dev        # watch mode, http://localhost:3000 (override with PORT)
npm run build && npm run start:prod

npm test                 # unit tests
npm run test:e2e         # end-to-end tests (supertest)
npm run lint
```

Swagger UI: <http://localhost:3000/api/docs> (use **Authorize** with the token from `/auth/login`).

### Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | public | `{ status, uptime, timestamp }` |
| `POST` | `/auth/login` | public | `{ email, password }` → `{ token, user }` |
| `GET` | `/facilities?search=&amenities=&page=&limit=` | Bearer | Paginated search, returns `{ data: [{ id, name, address }], meta: { total, page, limit, totalPages } }` |
| `GET` | `/facilities/:id` | Bearer | Full facility (name, address, amenities, location); 404 if unknown |

- `search`: case-insensitive; each query word matches as a **prefix** of any word in the facility name, and all words must match (`City` → "City Fitness Central", `central fit` → both "City Fitness Central" and "Melbourne Central Fitness").
- `amenities`: comma-separated (`Pool,Sauna`), case-insensitive. A facility matches if it has **at least one** of them (OR), which fits the "Pool or Sauna" use case. Combined with `search` using AND.
- `page` defaults to 1; `limit` defaults to 20 and is capped at 100.

### Example

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"awmtrg21@gmail.com","password":"secret"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

curl -H "Authorization: Bearer $TOKEN" "http://localhost:3000/facilities?search=City&amenities=Pool,Sauna&limit=10"
curl -H "Authorization: Bearer $TOKEN" http://localhost:3000/facilities/facility-001
```

### Search index

The dataset is loaded once at startup and indexed in memory (`src/facilities/facilities.service.ts`). Each name is tokenized into lowercase words; the index keeps a sorted array of unique words plus a `word → Set<facility>` map, and an `amenity → Set<facility>` map. A query word is resolved by binary-searching the sorted words for the range it prefixes (O(log W + matching words)) and unioning their sets; multiple words and the amenity filter are intersected starting from the smallest set, then the result is sorted and paginated. Request cost scales with the number of matches rather than the dataset size (no full `includes()` scan), so it stays fast at 100,000+ facilities. Very short prefixes (e.g. one letter) can still match a large share of the data; a production system would put this behind a dedicated search engine (OpenSearch/Postgres trigram) with the dataset in a database, and the repository class is the seam for that swap.

### Authentication caveat

`/auth/login` and the `BearerAuthGuard` wrap the **provided mock auth** (`assets/auth.ts`, adapted in `src/auth/mock-auth.util.ts`). Login accepts any credentials except password `error`, and tokens are just base64-encoded user JSON: there is **no signature or expiry verification**, so anyone can forge a token. This is for the challenge only and is not production authentication; a real deployment would verify signed JWTs (or delegate to an identity provider).

### Commit history

Commits follow the brief's own structure: core requirements first (search, then detail -- each split into an "add the endpoint" commit and a "secure it" commit), then the stretch goals in the order they're listed (amenities, pagination, health check, Swagger docs), then tests and docs. Rate limiting and a caching layer are the two stretch goals not implemented here.
