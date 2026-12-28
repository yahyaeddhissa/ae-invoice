# AE-Invoice

An online in-browser tool (PWA) for Moroccan Auto-Entrepreneurs to generate and manage their clients, invoices, contracts, proposals, budgets, ...etc.

Data is processed and stored on the user's device using OPFS + SQLite WASM.

Each workspace has its own database, encrypted with a key that only the user's password or recovery code can unlock. There is no server and no other way to recover the data if both are lost. Workspace names are stored unencrypted, so that they can be listed on the login screen.

## Features

- Create and manage clients
- Generate and manage invoices
- Draft and manage contracts
- Prepare and manage proposals
- Create and track budgets
- Manage payments and receipts
- Generate financial reports
- Back up everything to an encrypted file, and restore it on any device
- Export data to various formats
