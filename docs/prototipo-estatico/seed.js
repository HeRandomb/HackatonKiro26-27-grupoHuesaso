/* Datos 100 % ficticios para pruebas y demo. NIF y domicilios inventados. */
window.SEED = {
  entity: {
    name: 'Asociación Ejemplo Solidaria (ficticia)',
    nif: 'G28123453',
    law49: true,
    address: 'Calle de la Esperanza 12, 28000 Madrid',
    registryDate: '2005-03-14'
  },
  donors: [
    { id: 'd1', kind: 'F', name: 'Ana Pérez Gómez', nif: '12345678Z', street: 'Calle Mayor 1, 2ºA', zip: '28001', city: 'Madrid', province: 'Madrid' },
    { id: 'd2', kind: 'F', name: 'Luis García Ruiz', nif: '87654321X', street: 'Avenida del Mar 45', zip: '46001', city: 'Valencia', province: 'Valencia' },
    { id: 'd3', kind: 'F', name: 'Mary Johnson', nif: 'X1234567L', street: 'Calle Sol 8', zip: '29001', city: 'Málaga', province: 'Málaga' },
    { id: 'd4', kind: 'J', name: 'Panadería La Espiga S.L. (ficticia)', nif: 'B76543214', street: 'Polígono Norte, nave 3', zip: '08001', city: 'Barcelona', province: 'Barcelona' },
    { id: 'd5', kind: 'J', name: 'Fundación Luz Azul (ficticia)', nif: 'G98765431', street: 'Plaza Nueva 5', zip: '41001', city: 'Sevilla', province: 'Sevilla' }
  ],
  donations: [
    { id: 'n1', donorId: 'd1', date: '2024-02-10', amount: 50, method: 'transfer' },
    { id: 'n2', donorId: 'd1', date: '2025-02-10', amount: 60, method: 'directDebit' },
    { id: 'n3', donorId: 'd1', date: '2025-06-01', amount: 120.5, method: 'card' },
    { id: 'n4', donorId: 'd2', date: '2025-03-15', amount: 30, method: 'cash' },
    { id: 'n5', donorId: 'd3', date: '2025-11-20', amount: 200, method: 'transfer' },
    { id: 'n6', donorId: 'd4', date: '2025-12-01', amount: 1500, method: 'transfer' },
    { id: 'n7', donorId: 'd5', date: '2024-12-15', amount: 800.75, method: 'other' },
    { id: 'n8', donorId: 'd2', date: '2024-05-05', amount: 25, method: 'card' }
  ]
};
