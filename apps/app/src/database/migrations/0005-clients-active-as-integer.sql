CREATE TABLE clients_new (
	id TEXT PRIMARY KEY,
	-- Internal identifiers
	code TEXT NOT NULL,
	type TEXT NOT NULL,
	displayName TEXT NOT NULL,
	isActive INTEGER NOT NULL DEFAULT 0 CHECK (isActive IN (0, 1)),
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

INSERT INTO
	clients_new
SELECT
	id,
	code,
	type,
	displayName,
	CAST(isActive AS INTEGER),
	legalName,
	ice,
	if,
	rc,
	rcCity,
	tp,
	cnssNumber,
	email,
	phone,
	mobile,
	website,
	addressLine1,
	addressLine2,
	city,
	state,
	postalCode,
	countryCode,
	createdAt,
	updatedAt
FROM
	clients;

DROP TABLE clients;

ALTER TABLE clients_new
RENAME TO clients;
