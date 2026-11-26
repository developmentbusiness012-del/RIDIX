import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../supabaseClient";

const fcfa = (n) =>
  `${Math.round(Number(n) || 0).toLocaleString("fr-FR").replace(/\u202f/g, " ")} FCFA`;

const PERIODS = [
  { id: "all", label: "Depuis le début" },
  { id: "month", label: "Ce mois" },
  { id: "30d", label: "30 derniers jours" },
];

function periodRange(id) {
  const today = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  if (id === "month") {
    return { p_from: iso(new Date(today.getFullYear(), today.getMonth(), 1)), p_to: iso(today) };
  }
  if (id === "30d") {
    const from = new Date(today);
    from.setDate(from.getDate() - 30);
    return { p_from: iso(from), p_to: iso(today) };
  }
  return { p_from: null, p_to: null };
}

const monthLabel = (ym) => {
  const [y, m] = ym.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("fr-FR", { month: "short" });
};

function Stat({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-[#0F1B2B]">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export default function EspaceCommercial({ onOpenAccount, onSignOut }) {
  const [period, setPeriod] = useState("all");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const load = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      const { data: res, error: err } = await supabase.rpc("agent_my_dashboard", periodRange(period));
      if (err) {
        setError(
          err.message?.includes("Aucun espace commercial")
            ? "Ce compte n'est pas encore lié à un profil commercial. Contactez RIDIX pour l'activer."
            : "Impossible de charger vos chiffres. Réessayez dans un instant."
        );
      } else {
        setError(null);
        setData(res);
      }
      setLoading(false);
    },
    [period]
  );

  // Synchro : chargement, rafraîchissement toutes les 60 s et au retour sur l'onglet
  useEffect(() => {
    load();
    const timer = setInterval(() => load(true), 60000);
    const onFocus = () => load(true);
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [load]);

  const maxMonthly = useMemo(
    () => Math.max(1, ...(data?.monthly || []).map((m) => m.signups)),
    [data]
  );

  if (loading && !data) return <p className="min-h-screen bg-slate-50 p-6 text-slate-500">Chargement de vos chiffres…</p>;
  if (error && !data) return <div className="min-h-screen bg-slate-50 p-4"><p className="rounded-lg bg-amber-50 p-4 text-amber-900">{error}</p>{onOpenAccount && <button onClick={onOpenAccount} className="mt-3 rounded-lg bg-white px-3 py-1.5 text-sm ring-1 ring-slate-200">Mon compte RIDIX</button>}</div>;

  const { agent, stats, referrals, payouts, monthly } = data;
  const link = `https://ridixx-finance.vercel.app/?ref=${agent.code}`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(
    `Gérez vos finances et préparez vos dossiers de crédit avec RIDIX. Inscrivez-vous avec mon code ${agent.code} : ${link}`
  )}`;

  const exportCsv = () => {
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [
      ["Type", "Date", "Entreprise / note", "Plan", "Actif", "Montant FCFA"].map(esc).join(";"),
      ...referrals.map((r) => ["Filleul", new Date(r.created_at).toLocaleDateString("fr-FR"), r.company || "", r.plan, r.active ? "oui" : "non", r.commission].map(esc).join(";")),
      ...payouts.map((p) => ["Versement", new Date(p.paid_at).toLocaleDateString("fr-FR"), p.note || "", "", "", p.amount].map(esc).join(";")),
    ];
    const blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `parrainage_${agent.code}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(agent.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* presse-papiers indisponible */
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
    <div className="mx-auto max-w-3xl space-y-5 p-4 pb-16">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-semibold text-[#0F1B2B]">Espace commercial</h1>
        <div className="flex gap-2">
          {onOpenAccount && (
            <button onClick={onOpenAccount} className="rounded-lg bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200">
              Mon compte RIDIX
            </button>
          )}
          {onSignOut && (
            <button onClick={onSignOut} className="rounded-lg bg-white px-3 py-1.5 text-sm text-slate-700 ring-1 ring-slate-200">
              Déconnexion
            </button>
          )}
        </div>
      </div>
      {/* Solde à percevoir */}
      <section className="rounded-2xl bg-[#0F1B2B] p-6 text-white">
        <p className="text-sm text-white/70">Bonjour {agent.name.split(" ")[0]}, commission à percevoir</p>
        <p className="mt-2 text-4xl font-bold text-[#D4A017]">{fcfa(stats.balance)}</p>
        <p className="mt-3 text-sm text-white/70">
          {fcfa(stats.commission_total)} gagnés au total · {fcfa(stats.paid_total)} déjà versés · taux{" "}
          {Number(agent.commission_rate)} %
        </p>
        {!agent.active && (
          <p className="mt-3 rounded-lg bg-white/10 p-2 text-sm">Votre code est désactivé : les nouvelles inscriptions ne sont plus rattachées.</p>
        )}
      </section>

      {/* Code de parrainage */}
      <section className="rounded-xl border border-[#D4A017]/40 bg-[#D4A017]/5 p-4">
        <p className="text-sm text-slate-600">Votre code de parrainage</p>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <span className="rounded-lg bg-white px-4 py-2 text-xl font-bold tracking-widest text-[#0F1B2B] ring-1 ring-slate-200">
            {agent.code}
          </span>
          <button onClick={copy} className="rounded-lg bg-[#0F1B2B] px-4 py-2 text-sm font-medium text-white">
            {copied ? "Code copié" : "Copier le code"}
          </button>
          <button onClick={exportCsv} className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-[#0F1B2B] ring-1 ring-slate-300">
            Télécharger mes chiffres (CSV)
          </button>
          <a href={whatsapp} target="_blank" rel="noreferrer" className="rounded-lg bg-[#1E5F4A] px-4 py-2 text-sm font-medium text-white">
            Partager sur WhatsApp
          </a>
        </div>
      </section>

      {/* Période */}
      <div className="flex gap-2 overflow-x-auto">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            onClick={() => setPeriod(p.id)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm ${
              period === p.id ? "bg-[#0F1B2B] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Chiffres */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Inscriptions" value={period === "all" ? stats.signups_total : stats.signups_period} hint={period === "all" ? undefined : `${stats.signups_total} au total`} />
        <Stat label="Clients actifs" value={stats.actives_total} hint="Au moins une écriture saisie" />
        <Stat label="Clients Premium" value={stats.premium_now} hint="Abonnement en cours" />
        <Stat label="Clients payants" value={stats.paying_total} />
        <Stat label="Chiffre généré" value={fcfa(period === "all" ? stats.revenue_total : stats.revenue_period)} />
        <Stat label="Commission de la période" value={fcfa(period === "all" ? stats.commission_total : stats.commission_period)} />
      </section>

      {/* 6 derniers mois */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold text-[#0F1B2B]">Inscriptions sur 6 mois</h2>
        <div className="mt-4 flex h-32 items-end gap-3">
          {monthly.map((m) => (
            <div key={m.month} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="text-xs text-slate-500">{m.signups}</span>
              <div className="w-full rounded-t bg-[#1E5F4A]" style={{ height: `${(m.signups / maxMonthly) * 100}%`, minHeight: 4 }} />
              <span className="text-xs text-slate-500">{monthLabel(m.month)}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Filleuls */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <h2 className="p-4 pb-2 font-semibold text-[#0F1B2B]">Mes filleuls ({referrals.length})</h2>
        {referrals.length === 0 ? (
          <p className="p-4 pt-0 text-sm text-slate-500">Aucun filleul pour l'instant. Partagez votre code pour recevoir vos premières inscriptions.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {referrals.map((r, i) => (
              <li key={i} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">{r.company || "Entreprise non renseignée"}</p>
                  <p className="text-xs text-slate-500">
                    Inscrit le {new Date(r.created_at).toLocaleDateString("fr-FR")} ·{" "}
                    {r.plan === "premium" ? "Premium" : "Freemium"} · {r.active ? "actif" : "pas encore actif"}
                  </p>
                </div>
                <p className={`shrink-0 text-sm font-semibold ${r.commission > 0 ? "text-[#1E5F4A]" : "text-slate-400"}`}>
                  {r.commission > 0 ? `+${fcfa(r.commission)}` : "—"}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Versements */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <h2 className="p-4 pb-2 font-semibold text-[#0F1B2B]">Versements reçus</h2>
        {payouts.length === 0 ? (
          <p className="p-4 pt-0 text-sm text-slate-500">Aucun versement enregistré pour l'instant.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {payouts.map((p, i) => (
              <li key={i} className="flex items-center justify-between p-4">
                <div>
                  <p className="text-sm text-slate-800">{new Date(p.paid_at).toLocaleDateString("fr-FR")}</p>
                  {p.note && <p className="text-xs text-slate-500">{p.note}</p>}
                </div>
                <p className="font-semibold text-[#0F1B2B]">{fcfa(p.amount)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
    </div>
  );
}
