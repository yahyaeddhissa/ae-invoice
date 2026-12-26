import { useState } from "react";

import { EligibilityCheck } from "./eligibility-check";
import { OnboardingWizard } from "./onboarding-wizard";

export function Onboarding() {
	const [isRegistered, setIsRegistered] = useState(false);

	if (!isRegistered) {
		return <EligibilityCheck onConfirm={() => setIsRegistered(true)} />;
	}

	return <OnboardingWizard onExit={() => setIsRegistered(false)} />;
}
