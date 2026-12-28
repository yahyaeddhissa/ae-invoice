import { useEffect } from "react";

import { lock } from "../utils/session";

const IDLE_LIMIT = 15 * 60 * 1000;
const CHECK_INTERVAL = 30 * 1000;
const LAST_ACTIVITY_KEY = "ae-invoice:last-activity";
const ACTIVITY_EVENTS = [
	"pointermove",
	"pointerdown",
	"keydown",
	"wheel",
	"touchstart",
] as const;

/** Locks the app after 15 minutes without activity in any tab. */
export function useIdleLock() {
	useEffect(() => {
		let isLocking = false;

		const saveActivity = () =>
			localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));

		// Compares dates instead of using a long timer, since timers stop while
		// the device sleeps.
		const lockIfIdle = () => {
			const lastActivity = Number(
				localStorage.getItem(LAST_ACTIVITY_KEY),
			);
			if (Date.now() - lastActivity < IDLE_LIMIT) return false;
			if (!isLocking) void lock();
			isLocking = true;
			return true;
		};

		const handleActivity = () => {
			if (!lockIfIdle()) saveActivity();
		};

		saveActivity();
		const interval = setInterval(lockIfIdle, CHECK_INTERVAL);
		document.addEventListener("visibilitychange", lockIfIdle);
		for (const event of ACTIVITY_EVENTS) {
			window.addEventListener(event, handleActivity, { passive: true });
		}

		return () => {
			clearInterval(interval);
			document.removeEventListener("visibilitychange", lockIfIdle);
			for (const event of ACTIVITY_EVENTS) {
				window.removeEventListener(event, handleActivity);
			}
		};
	}, []);
}
