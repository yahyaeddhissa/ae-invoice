import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
	component: Home,
});

function Home() {
	return (
		<div className="p-2">
			<header>
				<div>AE-Invoice</div>
				<nav>
					<ul>
						<li>
							<a href="/">Accueil</a>
						</li>
						<li>
							<a href="/">Blog</a>
						</li>
						<li>
							<a href="/">Forum</a>
						</li>
						<li>
							<a href="/">Ressources</a>
							{/**
							 * - Guides
							 * - Tutoriels
							 * - Documentation
							 * */}
						</li>
					</ul>
				</nav>
			</header>
			<div>
				<h1>Bienvenue sur AE-Invoice</h1>
				<p>
					Gérez votre espace de travail auto-entrepreneur facilement
				</p>
			</div>
		</div>
	);
}
