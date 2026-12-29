import { cn } from "@ae-invoice/ui";
import {
	CircleGaugeIcon,
	CreditCardIcon,
	FileBarChartIcon,
	FilesIcon,
	FileSignatureIcon,
	FileTextIcon,
	FolderKanbanIcon,
	ListIcon,
	PlusIcon,
	ReceiptIcon,
	SettingsIcon,
	SignatureIcon,
	UserCircleIcon,
	UsersIcon,
	WalletIcon,
} from "lucide-react";
import { AppSidebarGroup } from "./app-sidebar-group";
import { AppSidebarItem } from "./app-sidebar-item";

export const AppSidebar = () => {
	return (
		<aside
			style={{
				// viewport height minus header height minus footer height
				height: `calc(100vh - 6.25rem - 2rem)`,
			}}
			className={cn(
				"sticky top-25 px-4 pb-10 flex flex-col gap-2 w-70 overflow-x-clip overflow-y-scroll",
				"[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
			)}
		>
			<AppSidebarGroup>
				<AppSidebarItem
					icon={CircleGaugeIcon}
					label="Tableau de bord"
					linkOptions={{ to: "/app" }}
				/>
			</AppSidebarGroup>
			<AppSidebarGroup title="Espace de travail">
				<AppSidebarItem
					icon={UsersIcon}
					label="Clients"
					linkOptions={{ to: "/app/clients" }}
				>
					<AppSidebarItem
						icon={ListIcon}
						label="Liste des clients"
						linkOptions={{
							to: "/app/clients/list",
						}}
					/>
					<AppSidebarItem
						icon={PlusIcon}
						label="Ajouter un client"
						linkOptions={{ to: "/app/clients/new" }}
					/>
				</AppSidebarItem>
				<AppSidebarItem icon={FolderKanbanIcon} label="Projets">
					<AppSidebarItem icon={ListIcon} label="Liste des projets" />
					<AppSidebarItem icon={PlusIcon} label="Ajouter un projet" />
				</AppSidebarItem>
				<AppSidebarItem icon={FileTextIcon} label="Devis">
					<AppSidebarItem icon={ListIcon} label="Liste des devis" />
					<AppSidebarItem icon={PlusIcon} label="Ajouter un devis" />
				</AppSidebarItem>
				<AppSidebarItem icon={SignatureIcon} label="Contrats">
					<AppSidebarItem
						icon={ListIcon}
						label="Liste des contrats"
					/>
					<AppSidebarItem
						icon={PlusIcon}
						label="Ajouter un contrat"
					/>
				</AppSidebarItem>
				<AppSidebarItem icon={ReceiptIcon} label="Factures">
					<AppSidebarItem
						icon={ListIcon}
						label="Liste des factures"
					/>
					<AppSidebarItem
						icon={PlusIcon}
						label="Ajouter une facture"
					/>
				</AppSidebarItem>
				<AppSidebarItem icon={FileSignatureIcon} label="Avoirs">
					<AppSidebarItem icon={ListIcon} label="Liste des avoirs" />
					<AppSidebarItem icon={PlusIcon} label="Ajouter un avoir" />
				</AppSidebarItem>
				<AppSidebarItem icon={WalletIcon} label="Paiements" />
				<AppSidebarItem icon={CreditCardIcon} label="Frais" />
				<AppSidebarItem icon={FilesIcon} label="Documents" />
				<AppSidebarItem icon={FileBarChartIcon} label="Rapports" />
			</AppSidebarGroup>
			<AppSidebarGroup title="Paramètres">
				<AppSidebarItem
					icon={UserCircleIcon}
					label="Profil"
					linkOptions={{ to: "/app/profile" }}
				/>
				<AppSidebarItem
					icon={SettingsIcon}
					label="Configuration"
					linkOptions={{ to: "/app/settings" }}
				/>
			</AppSidebarGroup>
		</aside>
	);
};

AppSidebar.displayName = "AppSidebar";
