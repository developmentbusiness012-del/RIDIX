import { useState } from "react";
import { Download, Smartphone, FileText, FileSpreadsheet, FileDown, FolderLock, Landmark, Users, ShieldCheck, CheckCircle2 } from "lucide-react";
import { useInstallPrompt } from "../useInstallPrompt";
import InstallGuideModal from "./InstallGuideModal";
import { downloadTemplate } from "./ImportCsv";

const BADGES = {
  all: { label: "Tous les comptes", cls: "bg-emerald-950/40 text-emerald-300 border-emerald-800/60" },
  premium: { label: "Premium", cls: "bg-amber-400/10 text-amber-300 border-amber-500/40" },
  agent: { label: "Comptes commerciaux", cls: "bg-sky-950/40 text-sky-300 border-sky-800/60" },
  admin: { label: "Administrateur", cls: "bg-violet-950/40 text-violet-300 border-violet-800/60" },
};

function Group({ kind, title, hint, children }) {
  const b = BADGES[kind];
  return (
    <section>
      <div className="flex items-center gap-2 mb-1">
        <h4 className="text-sm text-slate-100 font-medium">{title}</h4>
        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${b.cls}`}>{b.label}</span>
      </div>
      <p className="text-[11px] text-slate-500 mb-2">{hint}</p>
      <ul className="space-y-2">{children}</ul>
    </section>
  );
}

function Item({ icon: Icon, name, format, where, action, onAction, done }) {
  return (
    <li className="flex items-center gap-3 border border-slate-700 rounded-md px-3 py-2.5">
      <Icon size={16} className="text-amber-400 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-200">{name} <span className="text-[11px] text-slate-500">· {format}</span></p>
        <p className="text-[11px] text-slate-500">{where}</p>
      </div>
      {done ? (
        <span className="flex items-center gap-1 text-[11px] text-emerald-400 shrink-0"><CheckCircle2 size={13} /> {done}</span>
      ) : (
        <button onClick={onAction} className="shrink-0 text-xs px-2.5 py-1.5 rounded-md border border-slate-600 text-slate-200 hover:border-amber-400/60 hover:text-amber-300">
          {action}
        </button>
      )}
    </li>
  );
}

export default function DownloadsSection({ plan, isAgent, isAdmin, onExportExcel, onExportPdf, onGoTab, onUpgrade, onOpenAgent, onOpenAdmin }) {
  const { installed } = useInstallPrompt();
  const [showGuide, setShowGuide] = useState(false);
  const premium = plan === "premium";

  return (
    <div className="space-y-5">
      <Group kind="all" title="Disponible pour tous les comptes" hint="Gratuit, quelle que soit votre formule.">
        <Item icon={Smartphone} name="Application RIDIX" format="installation" where="Ajoutée à l'écran d'accueil de cet appareil" action="Installer" onAction={() => setShowGuide(true)} done={installed ? "Déjà installée" : null} />
        <Item icon={FileText} name="Rapport PDF" format="PDF" where="Synthèse, où est votre argent, catégories et écritures (selon les filtres du Tableau de bord)" action="Télécharger" onAction={onExportPdf} />
        <Item icon={FileSpreadsheet} name="Classeur Excel" format="Excel" where="Synthèse, trésorerie par compte, écritures et catégories (selon les filtres du Tableau de bord)" action="Télécharger" onAction={onExportExcel} />
        <Item icon={FileDown} name="Modèle d'import des écritures" format="CSV" where="Fichier exemple à remplir avant d'importer vos écritures" action="Télécharger" onAction={downloadTemplate} />
        <Item icon={FolderLock} name="Vos documents" format="fichiers déposés" where="Onglet Documents : téléchargez chaque fichier depuis sa ligne" action="Ouvrir" onAction={() => onGoTab("dataroom")} />
      </Group>

      <Group kind="premium" title="Réservé à la formule Premium" hint={premium ? "Inclus dans votre abonnement." : "Passez Premium pour y accéder."}>
        <Item icon={Landmark} name="Dossier de financement" format="PDF" where="Onglet Intelligence : dossier prêt à remettre à une banque ou un investisseur" action={premium ? "Ouvrir" : "Passer Premium"} onAction={premium ? () => onGoTab("intelligence") : onUpgrade} />
      </Group>

      {isAgent && (
        <Group kind="agent" title="Pour votre compte commercial" hint="Visible uniquement par les commerciaux.">
          <Item icon={Users} name="Mes chiffres de parrainage" format="CSV" where="Espace commercial : filleuls, commissions et versements" action="Ouvrir" onAction={onOpenAgent} />
        </Group>
      )}

      {isAdmin && (
        <Group kind="admin" title="Pour l'administrateur" hint="Visible uniquement par les administrateurs.">
          <Item icon={ShieldCheck} name="Rapports de l'activité et commerciaux" format="PDF, Excel, CSV" where="Espace admin : onglets Finances et Parrainage" action="Ouvrir" onAction={onOpenAdmin} />
        </Group>
      )}

      {showGuide && <InstallGuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
}
