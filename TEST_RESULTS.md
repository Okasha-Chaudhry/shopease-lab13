# Verification results

Checks performed on the supplied Lab 12 project after Lab 13 changes:

| Check | Result |
|---|---|
| Install exact packages using package-lock.json (`npm ci`) | Passed |
| React frontend production build | Passed |
| NestJS backend production build | Passed |
| Install runtime dependencies only (`npm ci --omit=dev`) | Passed |
| Serve built React index and JavaScript entry asset | Passed |
| PostgreSQL 16.16 connection and entity/table synchronization | Passed |
| Product read, authorization, validation, create, update, delete | Passed |
| Review creation and listing | Passed |
| Cart add and correct total including shipping | Passed |
| Checkout, order lookup, emptied cart, cancel order | Passed |
| Compose and GitHub Actions YAML parsing and key structure | Passed |
| JavaScript and workflow Bash script syntax | Passed |

The integration test script made 16 successful HTTP status/assertion checks against the compiled application with production-only dependencies and a temporary PostgreSQL 16.16 instance, using Node.js 24 in the verification environment. All test data was disposable.

**Not executed here:** Docker image build, Docker Compose container startup, GitHub Actions runs, GHCR publication or persistent runner deployment. A Docker engine and an authorized GitHub repository/deployment host were not available in this environment. Follow README.md to execute these steps and capture your own screenshots. The provided Dockerfile uses Node.js 22 and the published PostgreSQL 16 Alpine image.
