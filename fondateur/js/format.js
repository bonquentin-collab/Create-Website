// Mise en forme des nombres selon la langue : 1,2 M€ en français, €1.2M en anglais.
export function formats(langue = 'fr') {
  const loc = langue === 'en' ? 'en-GB' : 'fr-FR';
  const nf = (d) => new Intl.NumberFormat(loc, { minimumFractionDigits: d, maximumFractionDigits: d });
  const en = langue === 'en';
  const euros = (x) => {
    const a = Math.abs(x);
    const signe = x < 0 ? '−' : '';
    if (a >= 1e6) { const v = nf(a >= 1e8 ? 0 : 1).format(a / 1e6); return en ? `${signe}€${v}M` : `${signe}${v} M€`; }
    if (a >= 1e4) { const v = nf(0).format(a / 1e3); return en ? `${signe}€${v}k` : `${signe}${v} k€`; }
    const v = nf(0).format(a);
    return en ? `${signe}€${v}` : `${signe}${v} €`;
  };
  return {
    euros,
    eurosPrecis: (x, d = 2) => (en ? `€${nf(d).format(x)}` : `${nf(d).format(x)} €`),
    pct: (x, d = 1) => (en ? `${nf(d).format(x * 100)}%` : `${nf(d).format(x * 100)} %`),
    nombre: (x) => nf(0).format(x),
    mois: (x) => (x >= 99 ? (en ? 'unlimited' : 'illimité') : en ? `${nf(0).format(Math.floor(x))} month${Math.floor(x) === 1 ? '' : 's'}` : `${nf(0).format(Math.floor(x))} mois`),
  };
}
