import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const euros = (n) => `${n.toFixed(2)} €`;
const jour = (d) => new Date(d).toLocaleDateString('fr-FR');

// Même contenu que le PDF du serveur (Puppeteer), mais fabriqué dans le navigateur
export function creerPDF(type, piece, client) {
  const doc = new jsPDF();
  const bleu = [37, 99, 235];

  doc.setFont('helvetica', 'bold').setFontSize(26).setTextColor(...bleu).text(type, 14, 24);
  doc.setFontSize(12).setTextColor(100).text(`N° ${piece.numero}`, 14, 32);
  doc.setFont('helvetica', 'normal').setFontSize(10);
  doc.text(`Statut : ${piece.statut.replace('_', ' ')}`, 14, 39);
  doc.text(['Émetteur : M-Atici CRM', "Document de démonstration, sans valeur"], 196, 24, { align: 'right' });
  doc.setDrawColor(...bleu).setLineWidth(0.6).line(14, 45, 196, 45);

  doc.setTextColor(40);
  doc.text(client ? [client.entreprise, `${client.prenom} ${client.nom}`, client.adresse].filter(Boolean) : ['Client supprimé'], 14, 55);
  const dates = [`Date d'émission : ${jour(piece.dateEmission || piece.createdAt)}`];
  if (piece.dateEcheance) dates.push(`Date d'échéance : ${jour(piece.dateEcheance)}`);
  doc.text(dates, 196, 55, { align: 'right' });

  const droite = { halign: 'right' };
  autoTable(doc, {
    startY: 76,
    head: [['Description', 'Quantité', 'Prix U. HT', 'Total HT']],
    body: piece.lignes.map((l) => [l.description, l.quantite, euros(l.prixUnitaire), euros(l.total)]),
    foot: [
      ['', '', 'Sous-total HT', euros(piece.totalHT)],
      ['', '', `TVA (${piece.tva}%)`, euros(piece.totalTTC - piece.totalHT)],
      ['', '', 'Total TTC', euros(piece.totalTTC)],
    ],
    showFoot: 'lastPage',
    headStyles: { fillColor: bleu },
    footStyles: { fillColor: [248, 250, 252], textColor: 40 },
    columnStyles: { 1: droite, 2: droite, 3: droite },
    didParseCell: ({ cell, column }) => { if (column.index > 0) cell.styles.halign = 'right'; },
  });
  if (piece.notes) doc.text(doc.splitTextToSize(`Notes : ${piece.notes}`, 180), 14, doc.lastAutoTable.finalY + 12);

  return doc.output('blob');
}
