import m0001 from "./migrations/0001-create-profile.sql?raw";
import m0002 from "./migrations/0002-create-clients.sql?raw";
import m0003 from "./migrations/0003-create-files.sql?raw";
import m0004 from "./migrations/0004-add-profile-logo.sql?raw";
import m0005 from "./migrations/0005-clients-active-as-integer.sql?raw";

export const migrations: string[] = [m0001, m0002, m0003, m0004, m0005];
