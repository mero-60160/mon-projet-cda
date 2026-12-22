// Données entièrement inventées pour la démo publique.
// Emails en « .example » et téléphones en 06 39 98 : réservés à la fiction, ils n'existent pas.

const CLIENTS = [
  ['Claire', 'Morel', 'Atelier Morel', 'claire@atelier-morel.example', '06 39 98 10 21', '12 rue des Tilleuls, Amiens'],
  ['Hugo', 'Lambert', 'Lambert Rénovation', 'hugo@lambert-renovation.example', '06 39 98 14 07', '4 impasse du Moulin, Beauvais'],
  ['Inès', 'Garnier', 'Studio Garnier', 'ines@studio-garnier.example', '06 39 98 22 63', '27 avenue de la Gare, Lille'],
  ['Mehdi', 'Rousseau', 'Boulangerie Rousseau', 'mehdi@rousseau-pains.example', '06 39 98 31 88', '8 place du Marché, Creil'],
  ['Sarah', 'Petit', 'Cabinet Petit', 'sarah@cabinet-petit.example', '06 39 98 40 15', '51 rue Nationale, Compiègne'],
  ['Louis', 'Fontaine', 'Fontaine Paysage', 'louis@fontaine-paysage.example', '06 39 98 47 92', '3 chemin des Prés, Senlis'],
  ['Emma', 'Blanchard', 'Hôtel du Parc', 'emma@hotel-du-parc.example', '06 39 98 55 30', '19 boulevard du Parc, Reims'],
  ['Yanis', 'Perrin', 'Garage Perrin', 'yanis@garage-perrin.example', '06 39 98 63 74', '66 route de Paris, Clermont'],
];

// [client, il y a N mois, jour, statut, statut de la facture, lignes [description, quantité, prix]]
const DEVIS = [
  [1, 5, 6, 'accepté', 'payée', [['Mise aux normes électriques (T3)', 1, 2500], ["Main d'œuvre générale (heure)", 16, 45]]],
  [3, 5, 17, 'accepté', 'payée', [['Création Site Vitrine (WordPress)', 1, 1200], ['Création Charte Graphique & Logo', 1, 800]]],
  [2, 4, 9, 'accepté', 'payée', [['Installation complète salle de bain', 1, 4500]]],
  [6, 4, 21, 'refusé', null, [['Développement Application sur mesure', 1, 5000]]],
  [5, 3, 4, 'accepté', 'payée', [['Audit de sécurité web', 1, 800], ['Maintenance technique mensuelle', 12, 150]]],
  [4, 3, 19, 'accepté', 'payée', [['Pose fenêtre double vitrage PVC', 2, 650]]],
  [7, 2, 8, 'accepté', 'payée', [['Site E-commerce complet (Shopify)', 1, 3500], ["Coaching d'équipe (la journée)", 2, 800]]],
  [8, 2, 23, 'refusé', null, [['Installation tableau électrique', 1, 950]]],
  [6, 1, 5, 'accepté', 'en_attente', [['Développement Application sur mesure', 1, 5000], ['Maintenance technique mensuelle', 6, 150]]],
  [1, 1, 14, 'accepté', 'en_attente', [['Fabrication dressing sur mesure', 1, 1800]]],
  [3, 0, 2, 'accepté', null, [['Consulting Stratégie Marketing (heure)', 20, 120], ['Audit de sécurité web', 1, 800]]],
  [2, 0, 3, 'envoyé', null, [['Pose de parquet flottant (le m²)', 60, 35], ['Peinture acrylique 2 couches (m²)', 80, 25]]],
  [8, 0, 4, 'envoyé', null, [['Création Site Vitrine (WordPress)', 1, 1200]]],
  [4, 0, 5, 'brouillon', null, [['Prestation de nettoyage locaux (mois)', 6, 300]]],
];

const JOUR = 24 * 60 * 60 * 1000;

export function creerDonnees(maintenant = new Date()) {
  const clients = CLIENTS.map(([prenom, nom, entreprise, email, telephone, adresse], i) => ({
    id: i + 1, prenom, nom, entreprise, email, telephone, adresse,
  }));
  const devis = [];
  const factures = [];

  DEVIS.forEach(([clientId, mois, jour, statut, statutFacture, contenu], i) => {
    // Dates calculées depuis aujourd'hui, jamais dans le futur, pour des graphiques toujours remplis
    const prevue = new Date(maintenant.getFullYear(), maintenant.getMonth() - mois, jour, 10);
    const date = new Date(Math.min(prevue.getTime(), maintenant.getTime()));
    const annee = date.getFullYear();
    const lignes = contenu.map(([description, quantite, prixUnitaire]) => ({
      description, quantite, prixUnitaire, total: quantite * prixUnitaire,
    }));
    const totalHT = lignes.reduce((somme, l) => somme + l.total, 0);
    const commun = { clientId, lignes, totalHT, tva: 20, totalTTC: totalHT * 1.2, notes: '' };

    devis.push({
      ...commun, id: i + 1, numero: `DEV-${annee}-${String(i + 1).padStart(3, '0')}`, statut,
      dateEmission: date.toISOString(), createdAt: date.toISOString(),
    });
    if (statutFacture) {
      const n = factures.length + 1;
      factures.push({
        ...commun, id: n, devisId: i + 1, numero: `FACT-${annee}-${String(n).padStart(3, '0')}`, statut: statutFacture,
        createdAt: date.toISOString(), dateEcheance: new Date(date.getTime() + 30 * JOUR).toISOString(),
      });
    }
  });

  return { clients, devis, factures };
}
