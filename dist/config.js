// Návrh pro kontrolu vzhledu. Ceny zatím nejsou obchodní nabídkou.
window.viluna = {
  from: 'od 800 Kč',
  provisional: true,
  services: [
    { name: 'Klasické řasy', price: '800 Kč', note: 'Jedna řasa na jednu přírodní', fan: 1 },
    { name: '2D–3D objem', price: '1 000 Kč', note: 'Vějířek ze 2–3 řas', fan: 3 },
    { name: 'Volume řasy', price: '1 200 Kč', note: 'Hustší vějířky jemných řas', fan: 5 },
    { name: 'Doplnění řas', price: 'od 600 Kč', note: 'Obnovení plnosti řas', fan: 0 }
  ],
  contact: {
    name: '',
    address: '',
    hours: '',
    // Mezinárodní formát včetně předvolby. Prázdné pole ponechá ukázkový režim.
    whatsapp: '',
    message: 'Dobrý den, ráda bych se objednala na prodloužení řas. Jaké máte volné termíny?'
  }
};
