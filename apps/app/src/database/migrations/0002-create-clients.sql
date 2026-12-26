CREATE TABLE clients (
	id TEXT PRIMARY KEY,
	-- Internal identifiers
	code TEXT NOT NULL,
	type TEXT NOT NULL,
	displayName TEXT NOT NULL,
	isActive TEXT NOT NULL,
	-- Legal identity
	legalName TEXT NOT NULL,
	-- Moroccan legal identifiers
	ice TEXT NOT NULL,
	if TEXT NOT NULL,
	rc TEXT NOT NULL,
	rcCity TEXT NOT NULL,
	tp TEXT NOT NULL, -- Taxe professionnelle
	cnssNumber TEXT NOT NULL,
	-- Contact information
	email TEXT NOT NULL,
	phone TEXT NOT NULL,
	mobile TEXT NOT NULL,
	website TEXT NOT NULL,
	-- Address
	addressLine1 TEXT NOT NULL,
	addressLine2 TEXT NOT NULL,
	city TEXT NOT NULL,
	state TEXT NOT NULL,
	postalCode TEXT NOT NULL,
	countryCode TEXT NOT NULL DEFAULT 'MA',
	-- Audit
	createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
	updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
