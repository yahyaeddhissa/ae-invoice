import ReactDOM from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";

import { createAppRouter } from "./router";

async function bootstrap() {
	const router = createAppRouter();

	const rootElement = document.getElementById("app")!;

	if (!rootElement.innerHTML) {
		const root = ReactDOM.createRoot(rootElement);
		root.render(<RouterProvider router={router} />);
	}
}

bootstrap().catch((error) => {
	console.error("Failed to bootstrap the application:", error);
});
