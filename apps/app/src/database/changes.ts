import { DATA_CHANNEL, type DataChange } from "./protocol";

/**
 * Calls `listener` with the tables written by any tab of this app, including
 * this one. Returns a function that stops listening.
 */
export function subscribeToDataChanges(listener: (tables: string[]) => void) {
	const channel = new BroadcastChannel(DATA_CHANNEL);
	channel.onmessage = ({ data }: MessageEvent<DataChange>) => {
		listener(data.tables);
	};
	return () => channel.close();
}
