import { reinitialiserDemo } from './api';

export default function BandeauDemo() {
  return (
    <div className="bandeau-demo" role="note">
      <span>Démo : les clients et les montants sont inventés. Vos essais restent dans cet onglet.</span>
      <button type="button" onClick={reinitialiserDemo}>Tout remettre à zéro</button>
    </div>
  );
}
