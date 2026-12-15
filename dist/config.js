// Návrh pro kontrolu vzhledu. Ceny zatím nejsou obchodní nabídkou.
window.viluna = {
  from: 'od 600 Kč',
  provisional: true,
  services: [
    { name: 'Klasické řasy', price: '600 Kč', note: 'Jedna řasa na jednu přírodní', fan: 1 },
    { name: '2D objem', price: '700 Kč', note: 'Vějířek ze dvou řas', fan: 2 },
    { name: '3D objem', price: '800 Kč', note: 'Vějířek ze tří řas', fan: 3 },
    { name: 'Doplnění řas', price: '500 Kč', note: 'Obnovení plnosti řas', fan: 0 }
  ],
  contact: {
    name: 'Viktoria',
    address: 'Praha – Zbraslav', // Předběžná lokalita, bez přesné adresy.
    hours: 'Dle domluvy',
    // Mezinárodní formát včetně předvolby. Prázdné pole ponechá ukázkový režim.
    whatsapp: '',
    message: 'Dobrý den, ráda bych se objednala na prodloužení řas. Jaké máte volné termíny?'
  },
  studioEmail: ''
};
