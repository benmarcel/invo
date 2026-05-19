# b2b-multi-tenant-be

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.3.5. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
src/
├── config/                  # Global environmental setups (db connections, keys)
│   └── database.ts          
├── middleware/              # Global application interceptors
│   ├── auth.middleware.ts   # Decrypts JWT and verifies identity
│   └── tenant.middleware.ts # Enforces tenant isolation on the request
├── modules/                 # Feature-based domain folders
│   ├── auth/                # Sign up, Sign in, Token generation
│   │   ├── auth.controller.ts
│   │   ├── auth.routes.ts
│   │   └── auth.service.ts
│   ├── tenants/             # Managing organizations/companies
│   │   ├── tenant.controller.ts
│   │   ├── tenant.routes.ts
│   │   └── tenant.service.ts
│   └── invoices/            # Business actions (scoped by tenant)
│       ├── invoice.controller.ts
│       ├── invoice.routes.ts
│       └── invoice.service.ts
├── types/                   # TypeScript global type modifications
│   └── express.d.ts         # Merges tenantId into Express Request namespace
└── server.ts                # Application entry point
