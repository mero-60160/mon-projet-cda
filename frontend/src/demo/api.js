import axios, { AxiosError } from 'axios';
import { creerDonnees } from './donnees';

// Fausse API de la démo publique : elle répond aux mêmes routes que le backend,
// sans aucun appel réseau. Tout reste dans l'onglet du visiteur (sessionStorage).

const CLE = 'crm_demo';

const lire = () => {
  try {
    const garde = JSON.parse(sessionStorage.getItem(CLE));
    if (garde) return garde;
  } catch { /* stockage illisible : on repart des données de départ */ }
  return creerDonnees();
};
const ecrire = (base) => sessionStorage.setItem(CLE, JSON.stringify(base));

const erreur = (status, message) => Object.assign(new Error(message), { status });
const nouvelId = (liste) => Math.max(0, ...liste.map((e) => e.id)) + 1;
const recents = (liste) => [...liste].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id);

function trouver(liste, id, nom) {
  const element = liste.find((e) => e.id === Number(id));
  if (!element) throw erreur(404, `${nom} introuvable.`);
  return element;
}

function chiffrer({ clientId, numero, notes, lignes, tva = 20 }) {
  const detail = lignes.map((l) => {
    const quantite = Number(l.quantite) || 0;
    const prixUnitaire = Number(l.prixUnitaire) || 0;
    return { description: l.description, quantite, prixUnitaire, total: quantite * prixUnitaire };
  });
  const totalHT = detail.reduce((somme, l) => somme + l.total, 0);
  return { clientId, numero, notes, tva, lignes: detail, totalHT, totalTTC: totalHT * (1 + tva / 100) };
}

async function repondre(methode, chemin, corps) {
  const [ressource, id, action] = chemin.split('/');
  const route = `${methode} ${ressource}${id ? '/:id' : ''}${action ? `/${action}` : ''}`;
  const base = lire();
  const { clients, devis, factures } = base;
  const avecClient = (e) => ({ ...e, client: clients.find((c) => c.id === e.clientId) });
  const valider = (reponse) => { ecrire(base); return reponse; };

  if (ressource === 'authentification') {
    return { message: 'Connexion réussie.', token: 'demo', prenom: 'Visiteur', nom: 'Démo' };
  }

  switch (route) {
    case 'get clients': return [...clients].reverse();
    case 'post clients': {
      const client = { ...corps, id: nouvelId(clients) };
      clients.push(client);
      return valider(client);
    }
    case 'put clients/:id': return valider(Object.assign(trouver(clients, id, 'Client'), corps, { id: Number(id) }));
    case 'delete clients/:id': {
      const client = trouver(clients, id, 'Client');
      // Comme en base : un client lié à un devis ou à une facture ne peut pas être supprimé
      if ([...devis, ...factures].some((e) => e.clientId === client.id)) throw erreur(500, 'Erreur lors de la suppression.');
      clients.splice(clients.indexOf(client), 1);
      return valider({ message: 'Client supprimé avec succès.' });
    }

    case 'get devis': return recents(devis).map(avecClient);
    case 'post devis': {
      const date = new Date().toISOString();
      const nouveau = { ...chiffrer(corps), id: nouvelId(devis), statut: 'brouillon', dateEmission: date, createdAt: date };
      devis.push(nouveau);
      return valider(avecClient(nouveau));
    }
    case 'put devis/:id': return valider(avecClient(Object.assign(trouver(devis, id, 'Devis'), chiffrer(corps))));
    case 'delete devis/:id': {
      const cible = trouver(devis, id, 'Devis');
      if (factures.some((f) => f.devisId === cible.id)) throw erreur(500, 'Erreur serveur (suppression du devis).');
      devis.splice(devis.indexOf(cible), 1);
      return valider({ message: 'Devis supprimé de la base.' });
    }
    case 'patch devis/:id/statut': return valider(Object.assign(trouver(devis, id, 'Devis'), { statut: corps.statut }));
    case 'post devis/:id/send':
      trouver(devis, id, 'Devis').statut = 'envoyé';
      return valider({ message: "Démo : le devis passe en « envoyé », mais aucun email n'est parti." });

    case 'get factures': return recents(factures).map(avecClient);
    case 'post factures/:id': { // POST /api/factures/depuis-devis
      const source = trouver(devis, corps.devisId, 'Devis');
      if (source.statut !== 'accepté') throw erreur(400, "Impossible de créer une facture : le devis n'est pas accepté.");
      if (factures.some((f) => f.devisId === source.id)) throw erreur(400, 'Une facture existe déjà pour ce devis.');
      const maintenant = new Date();
      const echeance = new Date(maintenant);
      echeance.setDate(echeance.getDate() + 30);
      const { clientId, lignes, totalHT, totalTTC, tva, notes } = source;
      const facture = {
        clientId, lignes, totalHT, totalTTC, tva, notes,
        id: nouvelId(factures), devisId: source.id, statut: 'en_attente',
        numero: `FACT-${maintenant.getFullYear()}-${String(factures.length + 1).padStart(3, '0')}`,
        createdAt: maintenant.toISOString(), dateEcheance: echeance.toISOString(),
      };
      factures.push(facture);
      return valider(facture);
    }
    case 'patch factures/:id/statut': return valider(Object.assign(trouver(factures, id, 'Facture'), { statut: corps.statut }));

    case 'get devis/:id/pdf':
    case 'get factures/:id/pdf': {
      const estDevis = ressource === 'devis';
      const piece = avecClient(trouver(estDevis ? devis : factures, id, estDevis ? 'Devis' : 'Facture'));
      const { creerPDF } = await import('./pdf');
      return creerPDF(estDevis ? 'DEVIS' : 'FACTURE', piece, piece.client);
    }
    default: throw erreur(404, 'Route inconnue.');
  }
}

export function connecterVisiteur() {
  localStorage.setItem('crm_token', 'demo');
  localStorage.setItem('crm_user', JSON.stringify({ prenom: 'Visiteur', nom: 'Démo' }));
}

export function reinitialiserDemo() {
  sessionStorage.removeItem(CLE);
  connecterVisiteur();
  window.location.reload();
}

export function installerDemo() {
  connecterVisiteur();
  axios.defaults.adapter = async (config) => {
    const chemin = config.url.split('/api/')[1];
    const corps = config.data ? JSON.parse(config.data) : {};
    try {
      const data = await repondre(config.method, chemin, corps);
      return { data, status: 200, statusText: 'OK', headers: {}, config };
    } catch (e) {
      const response = { data: { message: e.message }, status: e.status || 500, statusText: '', headers: {}, config };
      throw new AxiosError(e.message, undefined, config, null, response);
    }
  };
}
