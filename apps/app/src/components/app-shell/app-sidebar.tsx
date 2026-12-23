import { cn } from "@ae-invoice/ui";
import { AppSidebarGroup } from "./app-sidebar-group";
import { AppSidebarItem } from "./app-sidebar-item";
import {
	CircleGaugeIcon,
	CreditCardIcon,
	FileBarChartIcon,
	FilesIcon,
	FileSignatureIcon,
	FileTextIcon,
	FolderKanbanIcon,
	ReceiptIcon,
	SettingsIcon,
	SignatureIcon,
	UserCircleIcon,
	UsersIcon,
	WalletIcon,
} from "lucide-react";

export const AppSidebar = () => {
	return (
		<aside
			style={{ height: `calc(100vh - 5.25rem - 1rem)` }}
			className={cn(
				"sticky top-25 px-4 py-3 flex flex-col gap-2 w-70 overflow-x-clip overflow-y-scroll",
				"[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
			)}
		>
			<AppSidebarGroup title="Espace de travail">
				<AppSidebarItem
					icon={CircleGaugeIcon}
					label="Tableau de bord"
				/>
				<AppSidebarItem icon={UsersIcon} label="Clients" />
				<AppSidebarItem icon={FolderKanbanIcon} label="Projets" />
				<AppSidebarItem icon={FileTextIcon} label="Devis" />
				<AppSidebarItem icon={SignatureIcon} label="Contrats" />
				<AppSidebarItem icon={ReceiptIcon} label="Factures" />
				<AppSidebarItem icon={FileSignatureIcon} label="Avoirs" />
				<AppSidebarItem icon={WalletIcon} label="Paiements" />
				<AppSidebarItem icon={CreditCardIcon} label="Frais" />
				<AppSidebarItem icon={FilesIcon} label="Documents" />
				<AppSidebarItem icon={FileBarChartIcon} label="Rapports" />
			</AppSidebarGroup>
			<AppSidebarGroup title="Paramètres">
				<AppSidebarItem icon={UserCircleIcon} label="Profil" />
				<AppSidebarItem icon={SettingsIcon} label="Configuration" />
			</AppSidebarGroup>
		</aside>
	);
};

AppSidebar.displayName = "AppSidebar";
