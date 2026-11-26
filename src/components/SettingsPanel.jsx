import { useState, useEffect, useRef } from "react";
import {
  X, ChevronLeft, ChevronRight, KeyRound, Bell, Building2, Users, CreditCard, Download, BookOpen, MessageCircle,
  FileText, ShieldCheck, ShieldAlert, Briefcase, LogOut, Trash2, Crown, Copy, Check,
} from "lucide-react";
import { supabase } from "../supabaseClient";
import { PROFILS, DEVISES, PLANS, ROLES, EMPLOYEE_RESTRICTIONS } from "../constants";
import { displayContact } from "../phoneAuth";
import { BUSINESS_TYPE_LIST } from "../businessProfiles";
import ChangePassword from "./ChangePassword";
import NotificationOptIn from "./NotificationOptIn";
import DownloadsSection from "./DownloadsSection";
import UserGuide from "./UserGuide";
import EmployeeKpiModal from "./EmployeeKpiModal";
import LegalDocsModal from "./LegalDocsModal";

const SUPPORT_URL = "https://wa.me/message/FYWJGBC3C22FH1";
const inputCls = "w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-base text-slate-100";

const TINTS = {
  amber: "bg-amber-400/15 text-amber-300",
  emerald: "bg-emerald-400/15 text-emerald-300",
  sky: "bg-sky-400/15 text-sky-300",
  violet: "bg-violet-400/15 text-violet-300",
  slate: "bg-slate-700/60 text-slate-300",
  rose: "bg-rose-400/15 text-rose-300",
};

function Group({ title, children }) {
  return (
    <section className="mb-5">
      {title && <h2 className="px-1 mb-2 text-sm text-slate-400">{title}</h2>}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 divide-y divide-slate-800 overflow-hidden">{children}</div>
    </section>
  );
}

function Row({ icon: Icon, tint = "amber", title, subtitle, onClick, href, danger = false }) {
  const Tag = href ? "a" : "button";
  const extra = href ? { href, target: "_blank", rel: "noreferrer" } : { onClick, type: "button" };
  return (
    <Tag {...extra} className="w-full flex items-center gap-3 px-3.5 min-h-[60px] py-2.5 text-left active:bg-slate-800 hover:bg-slate-800/60 transition-colors">
      <span className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${TINTS[danger ? "rose" : tint]}`}><Icon size={18} /></span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] ${danger ? "text-rose-300" : "text-slate-100"}`}>{title}</span>
        {subtitle && <span className="block text-xs text-slate-500 truncate">{subtitle}</span>}
      </span>
      <ChevronRight size={16} className="shrink-0 text-slate-600" />
    </Tag>
  );
}

function Hint({ children }) {
  return <p className="text-xs text-slate-500 mt-1.5">{children}</p>;
}

const PAGE_TITLES = {
  motdepasse: "Mot de passe",
  notifications: "Notifications",
  entreprise: "Mon entreprise",
  equipe: "Mon équipe",
  abonnement: "Mon abonnement",
  telechargements: "Téléchargements",
};

export default function SettingsPanel({
  company, plan, session, premiumExpiresAt, employees, onChangePlan, onRemoveEmployee, onUpdateEmployeeRole,
  onUpdateCompany, onDeleteAccount, onClose, planActionError, isAgent, isAdmin, onOpenAgent, onOpenAdmin,
  onExportExcel, onExportPdf, onGoTab,
}) {
  const [page, setPage] = useState(null); // null = écran d'accueil des paramètres
  const [copied, setCopied] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [legal, setLegal] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);

  // Le bouton « retour » du téléphone ramène à l'écran précédent des paramètres au lieu de quitter l'application.
  const depthRef = useRef(0);
  const closingRef = useRef(false);
  useEffect(() => {
    window.history.pushState({ ridixSettings: "home" }, "");
    depthRef.current = 1;
    const onPop = () => {
      const st = window.history.state;
      if (st && st.ridixSettings === "home") { depthRef.current = 1; setPage(null); }
      else if (st && st.ridixSettings) { depthRef.current = 2; setPage(st.ridixSettings); }
      else { depthRef.current = 0; closingRef.current = true; onClose(); }
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (!closingRef.current && depthRef.current > 0) {
        const n = depthRef.current;
        depthRef.current = 0;
        window.history.go(-n);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openPage = (id) => {
    if (page) window.history.replaceState({ ridixSettings: id }, "");
    else { window.history.pushState({ ridixSettings: id }, ""); depthRef.current = 2; }
    setPage(id);
  };
  const goBack = () => { if (page) window.history.back(); else closeAll(); };
  const closeAll = () => {
    closingRef.current = true;
    const n = depthRef.current;
    depthRef.current = 0;
    if (n > 0) window.history.go(-n);
    onClose();
  };

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(company.code); } catch { /* indisponible */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const businessLabel = BUSINESS_TYPE_LIST.find((t) => t.id === company.business_type)?.label;
  const premium = plan === "premium";
  const expiry = premiumExpiresAt ? new Date(premiumExpiresAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : null;
  const contact = displayContact(session?.user?.email);

  // ---------------- Écran d'accueil : tous les groupes visibles ----------------
  const home = (
    <>
      <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 mb-5">
        <span className="shrink-0 w-12 h-12 rounded-full bg-amber-400 text-slate-950 font-serif text-xl flex items-center justify-center">
          {(company.name || "R").trim().charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-lg text-slate-50 truncate">{company.name}</p>
          {contact && <p className="text-xs text-slate-500 truncate">{contact}</p>}
        </div>
        <span className={`shrink-0 text-xs px-2.5 py-1 rounded-full border ${premium ? "text-amber-300 border-amber-600/60 bg-amber-400/10" : "text-slate-400 border-slate-600"}`}>
          {premium ? "Premium" : "Gratuit"}
        </span>
      </div>

      {isAgent && (
        <button type="button" onClick={onOpenAgent}
          className="w-full mb-5 flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-amber-400/10 active:bg-amber-400/20 px-4 py-4 text-left">
          <span className="shrink-0 w-10 h-10 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center"><Briefcase size={20} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-base text-slate-50 font-medium">Espace commercial</span>
            <span className="block text-xs text-slate-400">Vos filleuls, vos commissions et vos versements</span>
          </span>
          <ChevronRight size={18} className="text-amber-300" />
        </button>
      )}

      <Group title="Mon compte">
        <Row icon={KeyRound} title="Mot de passe" subtitle="Changer mon mot de passe" onClick={() => openPage("motdepasse")} />
        <Row icon={Bell} tint="sky" title="Notifications" subtitle="Rappels pour saisir vos écritures" onClick={() => openPage("notifications")} />
      </Group>

      <Group title="Mon entreprise">
        <Row icon={Building2} tint="emerald" title="Informations de l'entreprise" subtitle={`${businessLabel || "Type d'activité à choisir"} · ${company.devise_base}`} onClick={() => openPage("entreprise")} />
        <Row icon={Users} tint="emerald" title="Équipe" subtitle={!premium ? "Réservé à Premium" : employees.length ? `${employees.length} employé${employees.length > 1 ? "s" : ""}` : "Inviter des collaborateurs"} onClick={() => openPage("equipe")} />
      </Group>

      <Group title="Abonnement">
        <Row icon={CreditCard} title="Mon abonnement" subtitle={premium ? (expiry ? `Premium · jusqu'au ${expiry}` : "Premium actif") : "Gratuit · passer en Premium"} onClick={() => openPage("abonnement")} />
      </Group>

      <Group title="Téléchargements">
        <Row icon={Download} tint="violet" title="Mes téléchargements" subtitle="Rapports PDF, Excel, application" onClick={() => openPage("telechargements")} />
      </Group>

      <Group title="Aide et informations">
        <Row icon={BookOpen} tint="sky" title="Guide d'utilisation" subtitle="Apprendre à utiliser RIDIX pas à pas" onClick={() => setShowGuide(true)} />
        <Row icon={MessageCircle} tint="emerald" title="Contacter l'assistance" subtitle="Nous écrire sur WhatsApp" href={SUPPORT_URL} />
        <Row icon={FileText} tint="slate" title="Conditions d'utilisation" onClick={() => setLegal("cgu")} />
        <Row icon={ShieldAlert} tint="slate" title="Confidentialité" subtitle="Comment vos données sont protégées" onClick={() => setLegal("confidentialite")} />
      </Group>

      {isAdmin && (
        <Group title="Administration">
          <Row icon={ShieldCheck} tint="violet" title="Espace administrateur" onClick={onOpenAdmin} />
        </Group>
      )}

      <Group>
        <Row icon={LogOut} tint="slate" title="Se déconnecter" onClick={() => supabase.auth.signOut()} />
        <Row icon={Trash2} danger title="Supprimer mon compte" subtitle="Efface définitivement vos données" onClick={onDeleteAccount} />
      </Group>
    </>
  );

  // ---------------- Sous-pages ----------------
  const pages = {
    motdepasse: <ChangePassword defaultOpen onCancel={goBack} />,

    notifications: (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 space-y-3">
        <p className="text-sm text-slate-300">Recevez un rappel chaque jour pour penser à noter vos recettes et vos dépenses.</p>
        <NotificationOptIn userId={session?.user?.id} context="dashboard" variant="dark" label="Activer les rappels" />
        <Hint>Votre téléphone vous demandera d'autoriser les notifications.</Hint>
      </div>
    ),

    entreprise: (
      <div className="space-y-5">
        <div>
          <label className="text-sm text-slate-200 block mb-1.5">Type d'activité</label>
          <select value={company.business_type || ""} onChange={(e) => e.target.value && onUpdateCompany({ business_type: e.target.value })} className={inputCls}>
            {!company.business_type && <option value="">— À choisir —</option>}
            {BUSINESS_TYPE_LIST.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
          <Hint>Adapte l'accueil, les catégories et les indicateurs à votre métier. Vos écritures sont conservées.</Hint>
        </div>
        <div>
          <label className="text-sm text-slate-200 block mb-1.5">Orientation commerciale</label>
          <select value={company.profil} onChange={(e) => onUpdateCompany({ profil: e.target.value })} className={inputCls}>
            {PROFILS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm text-slate-200 block mb-1.5">Devise de base</label>
          <select value={company.devise_base} onChange={(e) => onUpdateCompany({ devise_base: e.target.value })} className={inputCls}>
            {DEVISES.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <Hint>C'est la monnaie dans laquelle vos totaux sont affichés.</Hint>
        </div>
        <Hint>Vos changements sont enregistrés automatiquement.</Hint>
      </div>
    ),

    equipe: (
      <div className="space-y-5">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <p className="text-sm text-slate-200 mb-2">Code de votre entreprise</p>
          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5">
            <span className="font-mono text-lg text-amber-300 tracking-widest flex-1">{company.code}</span>
            <button type="button" onClick={copyCode} className="flex items-center gap-1.5 text-sm text-slate-300 px-2 py-1">
              {copied ? <><Check size={15} className="text-emerald-400" /> Copié</> : <><Copy size={15} /> Copier</>}
            </button>
          </div>
          <Hint>Donnez ce code à vos employés pour qu'ils rejoignent votre entreprise (offre Premium).</Hint>
        </div>

        <div>
          <h2 className="px-1 mb-2 text-sm text-slate-400">Employés ({employees.length})</h2>
          {!premium ? (
            <p className="text-sm text-slate-400 rounded-2xl bg-slate-900 border border-slate-800 p-4">Passez en Premium pour inviter des employés.</p>
          ) : employees.length === 0 ? (
            <p className="text-sm text-slate-400 rounded-2xl bg-slate-900 border border-slate-800 p-4">Aucun employé n'a encore rejoint votre entreprise.</p>
          ) : (
            <div className="space-y-2">
              {employees.map((e) => (
                <div key={e.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-3">
                  <button type="button" onClick={() => setViewingEmployee(e)} className="text-[15px] text-slate-100 text-left truncate w-full mb-2">
                    {e.name || displayContact(e.email) || "Employé"}
                  </button>
                  <div className="flex items-center gap-2">
                    <select value={e.role} onChange={(ev) => onUpdateEmployeeRole(e.id, ev.target.value)} className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-slate-200">
                      {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                    </select>
                    <button type="button" onClick={() => onRemoveEmployee(e.id)} className="shrink-0 flex items-center gap-1.5 text-sm text-rose-300 border border-rose-900/50 rounded-xl px-3 py-2.5">
                      <Trash2 size={14} /> Retirer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <details className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <summary className="text-sm text-slate-200 cursor-pointer">Que peut faire chaque rôle ?</summary>
          <div className="mt-3 space-y-2">
            {ROLES.map((r) => <p key={r.id} className="text-xs text-slate-400"><span className="text-slate-200 font-medium">{r.label} :</span> {r.description}</p>)}
          </div>
        </details>
        <details className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
          <summary className="text-sm text-slate-200 cursor-pointer">Ce que les employés ne peuvent pas faire</summary>
          <ul className="mt-3 space-y-1.5">
            {EMPLOYEE_RESTRICTIONS.map((r) => <li key={r} className="text-xs text-slate-400">• {r}</li>)}
          </ul>
        </details>
      </div>
    ),

    abonnement: (
      <div className="space-y-4">
        <div className={`rounded-2xl border p-4 ${premium ? "border-amber-400/40 bg-amber-400/5" : "border-slate-700 bg-slate-900"}`}>
          <p className="font-serif text-lg text-slate-50 flex items-center gap-2 mb-1">
            {premium && <Crown size={17} className="text-amber-400" />} {premium ? "Premium actif" : "Formule gratuite"}
          </p>
          {premium && expiry ? (
            <p className="text-sm text-slate-400">Actif jusqu'au <span className="text-slate-200">{expiry}</span></p>
          ) : premium ? (
            <p className="text-sm text-slate-400">Accès Premium sans date de fin.</p>
          ) : (
            <p className="text-sm text-slate-400">Le stock, les crédits, l'intelligence financière et l'équipe sont réservés à Premium.</p>
          )}
        </div>

        {planActionError && <p className="text-sm text-rose-400">{planActionError}</p>}

        <button type="button" onClick={() => onChangePlan("premium")}
          className="w-full bg-amber-400 active:bg-amber-300 text-slate-950 font-medium rounded-xl py-3.5 text-base flex items-center justify-center gap-2">
          <Crown size={16} /> {premium ? "Renouveler mon abonnement" : "Passer en Premium"}
        </button>
        {premium && (
          <button type="button" onClick={() => onChangePlan("freemium")} className="w-full text-sm text-slate-500 underline py-2">
            Repasser en formule gratuite
          </button>
        )}

        <Group title="Formules disponibles">
          {PLANS.filter((p) => p.planKey).map((p) => (
            <div key={p.planKey} className="flex items-center justify-between px-3.5 py-3 text-sm">
              <span className="text-slate-200">{p.label}</span>
              <span className="font-mono text-amber-300">{p.price}{p.originalPrice && <span className="text-slate-600 line-through ml-1.5">{p.originalPrice}</span>}</span>
            </div>
          ))}
        </Group>
      </div>
    ),

    telechargements: (
      <DownloadsSection plan={plan} isAgent={isAgent} isAdmin={isAdmin}
        onExportExcel={onExportExcel} onExportPdf={onExportPdf} onGoTab={onGoTab}
        onUpgrade={() => openPage("abonnement")} onOpenAgent={onOpenAgent} onOpenAdmin={onOpenAdmin} />
    ),
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 sm:bg-slate-950/80 sm:flex sm:items-center sm:justify-center sm:p-4">
      <div className="flex flex-col h-full w-full bg-slate-950 sm:h-[85vh] sm:max-w-lg sm:rounded-2xl sm:border sm:border-slate-800 overflow-hidden">
        <header className="shrink-0 flex items-center gap-1 px-2 pb-3 bg-slate-900 border-b border-slate-800"
          style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }}>
          {page ? (
            <button type="button" onClick={goBack} aria-label="Retour" className="w-11 h-11 flex items-center justify-center text-slate-300 active:bg-slate-800 rounded-full"><ChevronLeft size={22} /></button>
          ) : <span className="w-3" />}
          <h1 className="flex-1 font-serif text-xl text-slate-50 truncate">{page ? PAGE_TITLES[page] : "Paramètres"}</h1>
          <button type="button" onClick={closeAll} aria-label="Fermer les paramètres" className="w-11 h-11 flex items-center justify-center text-slate-400 active:bg-slate-800 rounded-full"><X size={20} /></button>
        </header>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 pt-4" style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}>
          {page ? pages[page] : home}
        </div>
      </div>

      {showGuide && <UserGuide onClose={() => setShowGuide(false)} />}
      {legal && <LegalDocsModal initialTab={legal} onClose={() => setLegal(null)} />}
      {viewingEmployee && (
        <EmployeeKpiModal employee={viewingEmployee} companyId={company.id} deviseBase={company.devise_base} onClose={() => setViewingEmployee(null)} />
      )}
    </div>
  );
}
