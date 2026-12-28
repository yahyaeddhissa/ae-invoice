CREATE TABLE profile (
	id INTEGER PRIMARY KEY CHECK (id = 1),
	-- Personal information
	firstName TEXT NOT NULL,
	lastName TEXT NOT NULL,
	cnie TEXT NOT NULL,
	-- Registre National de l'Auto-Entrepreneur (RNAE)
	rnaeNumber TEXT NOT NULL,
	registrationDate TEXT NOT NULL,
	activityCategory TEXT NOT NULL, -- COMMERCIAL_INDUSTRIAL_ARTISANAL or SERVICES
	activityLabel TEXT NOT NULL,
	-- Moroccan legal identifiers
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
	createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
	updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
