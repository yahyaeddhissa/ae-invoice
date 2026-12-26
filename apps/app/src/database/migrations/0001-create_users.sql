CREATE TABLE users (
	id TEXT PRIMARY KEY,
	-- Personal information
	firstName TEXT NOT NULL,
	lastName TEXT NOT NULL,
	-- Moroccan legal identifiers
	cnie TEXT NOT NULL,
	ice TEXT NOT NULL,
	if TEXT NOT NULL,
	tp TEXT NOT NULL, -- Taxe professionnelle
	cnssNumber TEXT NOT NULL,
	-- Contact information
	email TEXT NOT NULL,
	phone TEXT NOT NULL,
	website TEXT NOT NULL,
	-- Address
	addressLine1 TEXT NOT NULL,
	addressLine2 TEXT NOT NULL,
	city TEXT NOT NULL,
	-- Audit
	createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
	updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
