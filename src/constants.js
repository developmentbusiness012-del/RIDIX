import { Store, Package, Ship, Layers, Landmark, Smartphone, Wallet, HelpCircle } from "lucide-react";

export const DEVISES = ["XAF", "EUR", "USD", "GBP", "CNY", "NGN"];

export const TYPES_OP = [
  { id: "local", label: "Local", icon: Store },
  { id: "import", label: "Import", icon: Package },
  { id: "export", label: "Export", icon: Ship },
  { id: "autre", label: "Autre", icon: Layers },
];

export const CATEGORIES_RECETTE = ["Vente locale", "Vente export", "Prestation de service", "Financement reçu", "Autre recette"];
export const CATEGORIES_DEPENSE = [
  "Achat marchandise",
  "Transport / Fret",
  "Douane & taxes import",
  "Logistique / Entrepôt",
  "Marketing",
  "Salaires",
  "Loyer",
  "Impôts & taxes",
  "Frais bancaires / change",
  "Autre dépense",
];

// Catégorie(s) de dépense assimilée(s) au coût des marchandises vendues (COGS) pour le compte de résultat.
export const CATEGORIES_COGS = ["Achat marchandise", "Sous-traitance"];
// Mapping catégorie -> ligne du compte de résultat / cash-flow (Bloc 3 & 4).
export const CATEGORIE_LIGNE = {
  "Vente locale": "ventes",
  "Vente export": "ventes",
  "Prestation de service": "ventes",
  "Financement reçu": "financements_recus",
  "Autre recette": "autres_revenus",
  // Catégories propres aux profils d'activité (voir businessProfiles.js)
  "Vente de produits": "ventes",
  "Consultation / Conseil": "ventes",
  "Abonnement / Contrat récurrent": "ventes",
  "Acompte client": "ventes",
  "Vente comptoir": "ventes",
  "Vente en ligne / réseaux sociaux": "ventes",
  "Vente à crédit": "ventes",
  "Vente en gros": "ventes",
  "Vente à crédit (revendeur)": "ventes",
  "Sous-traitance": "cogs",
  "Déplacements & transport": "charges_exploitation",
  "Matériel & logiciels": "charges_exploitation",
  "Électricité, eau & internet": "charges_exploitation",
  "Emballage & fournitures": "charges_exploitation",
  "Achat marchandise": "cogs",
  "Transport / Fret": "charges_exploitation",
  "Douane & taxes import": "charges_exploitation",
  "Logistique / Entrepôt": "charges_exploitation",
  "Marketing": "charges_exploitation",
  "Salaires": "salaires",
  "Loyer": "loyer",
  "Impôts & taxes": "impots",
  "Frais bancaires / change": "charges_financieres",
  "Autre dépense": "charges_exploitation",
};

export const CASH_ACCOUNT_TYPES = [
  { id: "banque", label: "Compte bancaire", icon: Landmark },
  { id: "mobile_money", label: "Mobile Money", icon: Smartphone },
  { id: "caisse", label: "Caisse (espèces)", icon: Wallet },
  { id: "autre", label: "Autre", icon: HelpCircle },
];
export function cashAccountTypeLabel(id) {
  return CASH_ACCOUNT_TYPES.find((t) => t.id === id)?.label || id;
}
export function cashAccountTypeIcon(id) {
  return CASH_ACCOUNT_TYPES.find((t) => t.id === id)?.icon || HelpCircle;
}

export const LIABILITY_CATEGORIES = [
  { id: "pret_bancaire", label: "Prêt bancaire" },
  { id: "pret_associe", label: "Prêt associé" },
  { id: "decouvert", label: "Découvert bancaire" },
  { id: "leasing", label: "Leasing / Crédit-bail" },
  { id: "caution", label: "Caution" },
  { id: "garantie", label: "Garantie" },
  { id: "autre", label: "Autre engagement" },
];
export function liabilityCategoryLabel(id) {
  return LIABILITY_CATEGORIES.find((c) => c.id === id)?.label || id;
}

export const PROFILS = [
  { id: "local", label: "Commerçant local" },
  { id: "importateur", label: "Importateur" },
  { id: "exportateur", label: "Exportateur" },
  { id: "mixte", label: "Mixte (import & export)" },
];

export const PALETTE = { local: "#818cf8", import: "#fbbf24", export: "#34d399", autre: "#94a3b8" };

export const MOIS_FR = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"];

export const PAYS_AFRIQUE = [
  "Afrique du Sud", "Algérie", "Angola", "Bénin", "Botswana", "Burkina Faso", "Burundi",
  "Cameroun", "Cap-Vert", "Comores", "Congo-Brazzaville", "Congo-Kinshasa (RDC)", "Côte d'Ivoire",
  "Djibouti", "Égypte", "Érythrée", "Eswatini", "Éthiopie", "Gabon", "Gambie", "Ghana", "Guinée",
  "Guinée-Bissau", "Guinée équatoriale", "Kenya", "Lesotho", "Liberia", "Libye", "Madagascar",
  "Malawi", "Mali", "Maroc", "Maurice", "Mauritanie", "Mozambique", "Namibie", "Niger", "Nigeria",
  "Ouganda", "Rwanda", "Sao Tomé-et-Principe", "Sénégal", "Seychelles", "Sierra Leone", "Somalie",
  "Soudan", "Soudan du Sud", "Tanzanie", "Tchad", "Togo", "Tunisie", "Zambie", "Zimbabwe", "Autre",
];

export const PLANS = [
  {
    id: "freemium",
    label: "Freemium",
    price: "0 FCFA",
    tagline: "Pour démarrer seul",
    features: [
      "Jusqu'à 2 entreprises",
      "1 seul utilisateur (vous)",
      "Recettes, dépenses, import CSV, exports Excel/PDF",
      "Tableau de bord (aujourd'hui, semaine, mois, année)",
      "Bilan simplifié (actifs, passifs, patrimoine net)",
      "Data Room : stockage sécurisé de vos documents",
    ],
  },
  {
    id: "premium_1m",
    planKey: "1m",
    label: "Premium — 1 mois",
    price: "7 000 FCFA",
    period: "/ 1 mois",
    tagline: "Pour essayer Premium, sans engagement",
    features: [
      "Toutes les fonctionnalités Premium, sans limite d'entreprises",
      "Stocks, crédits clients, analyse financière et dossier de financement PDF",
      "Employés illimités, connectés via le code entreprise",
      "Sans engagement : reconduisez-le quand vous voulez",
    ],
  },
  {
    id: "premium",
    planKey: "2m",
    label: "Premium — 2 mois",
    price: "14 000 FCFA",
    period: "/ 2 mois",
    tagline: "Pour piloter et faire grandir votre commerce",
    features: [
      "Tout Freemium, sans limite d'entreprises",
      "Gestion des stocks avec alertes de rupture",
      "Suivi des crédits clients et dettes fournisseurs",
      "Analyse financière avancée : compte de résultat, cash-flow, DSCR",
      "Score de santé financière et dossier de financement PDF",
      "Employés illimités, connectés via le code entreprise",
    ],
  },
  {
    id: "premium_2y",
    planKey: "2y",
    label: "Premium — 2 ans",
    price: "150 000 FCFA",
    originalPrice: "168 000 FCFA",
    period: "/ 2 ans",
    promo: true,
    promoLabel: "🔥 Offre de lancement",
    tagline: "Le meilleur tarif pour un engagement long terme",
    features: [
      "Tout ce qui est inclus dans Premium 2 mois",
      "Le meilleur prix au mois sur la durée",
      "Pas de renouvellement à gérer pendant 2 ans",
    ],
  },
];

// Ce que les comptes employés NE peuvent PAS faire (restrictions communes à tous les rôles)
export const EMPLOYEE_RESTRICTIONS = [
  "Créer, renommer ou supprimer une entreprise",
  "Modifier les paramètres de l'entreprise (nom, devise, profil, code entreprise)",
  "Supprimer une écriture existante",
  "Voir ou gérer la liste des employés",
  "Changer l'offre Freemium / Premium",
  "Accéder à une autre entreprise que celle assignée par le code",
];

// Ce que les comptes employés PEUVENT faire (droits de base, communs à tous)
export const EMPLOYEE_ALLOWED = [
  "Ajouter des écritures (recettes et dépenses)",
  "Importer des écritures en masse via CSV",
  "Consulter le tableau de bord, les graphiques et les rapports",
  "Exporter les écritures en Excel ou PDF",
];

// Rôles différenciés (Étape 2 de la feuille de route) — chaque droit est aussi appliqué
// côté base de données (RLS), pas seulement dans l'interface.
export const ROLES = [
  { id: "employe", label: "Non catégorisé", description: "Accès minimal par défaut. Peut saisir des transactions mais pas gérer le stock, les crédits ou le bilan tant qu'un rôle ne lui est pas attribué." },
  { id: "comptable", label: "Comptable", description: "Accès complet aux données financières : stock, crédits/dettes, bilan, intelligence financière." },
  { id: "caissier", label: "Caissier", description: "Gère le stock (ajout, ajustement des quantités). Pas d'accès aux crédits ni au bilan." },
  { id: "commercial", label: "Commercial", description: "Gère les crédits clients et dettes fournisseurs. Consultation du stock seulement (pas de modification)." },
  { id: "gestionnaire", label: "Gestionnaire", description: "Accès large : stock, crédits/dettes, bilan et intelligence financière." },
];

export function roleLabel(role) {
  return ROLES.find((r) => r.id === role)?.label || role;
}

// Rôles autorisés à écrire (ajouter/modifier) dans chaque module — reflète les policies RLS Supabase.
export const STOCK_WRITE_ROLES = ["comptable", "gestionnaire", "caissier"];
export const CREDITS_WRITE_ROLES = ["comptable", "gestionnaire", "commercial"];
export const BILAN_ROLES = ["comptable", "gestionnaire"]; // lecture ET écriture

// Calcule les permissions effectives d'un utilisateur pour l'entreprise active.
export function getPermissions(role, isOwner) {
  if (isOwner) {
    return { canManageStock: true, canManageCredits: true, canViewBilan: true, canViewIntelligence: true };
  }
  return {
    canManageStock: STOCK_WRITE_ROLES.includes(role),
    canManageCredits: CREDITS_WRITE_ROLES.includes(role),
    canViewBilan: BILAN_ROLES.includes(role),
    canViewIntelligence: BILAN_ROLES.includes(role),
  };
}

export function formatMontant(v, devise) {
  try {
    return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Math.round(v || 0)) + " " + devise;
  } catch {
    return Math.round(v || 0) + " " + devise;
  }
}
