export const CONFIG = {
  TILE_SIZE: 48,
  GRID_COLS: 8,
  GRID_ROWS: 5,
  DAY_SECONDS: 30,
  DAYS_PER_SEASON: 10,
  SEASONS: ['Spring', 'Summer', 'Autumn', 'Winter'],
  CROPS: {
    tomato: { name: 'Tomato', color: '#e74c3c', value: 15, seedCost: 5, waterNeeded: 2, daysToGrow: 2, prefSeason: 'Summer' },
    carrot: { name: 'Carrot', color: '#e67e22', value: 10, seedCost: 3, waterNeeded: 2, daysToGrow: 2, prefSeason: 'Spring' },
    pumpkin: { name: 'Pumpkin', color: '#d35400', value: 35, seedCost: 12, waterNeeded: 3, daysToGrow: 3, prefSeason: 'Autumn' },
    sunflower: { name: 'Sunflower', color: '#f1c40f', value: 25, seedCost: 8, waterNeeded: 2, daysToGrow: 2, prefSeason: 'Summer' },
    strawberry: { name: 'Strawberry', color: '#ff6b81', value: 20, seedCost: 7, waterNeeded: 2, daysToGrow: 2, prefSeason: 'Spring' }
  }
};
