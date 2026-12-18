export type Category = 'Outdoors' | 'Culture' | 'Food & drink';
export type Coordinates = { latitude: number; longitude: number };

type ActivityDetails = {
  id: string;
  activityName: string;
  activityType: Category;
  address: string;
  neighborhood: string;
  description: string;
  duration: number;
  coordinates: Coordinates;
  date?: string;
  rating?: number;
};

export class Activity {
  constructor(private readonly details: ActivityDetails) {}

  get id() { return this.details.id; }
  get activityName() { return this.details.activityName; }
  get activityType() { return this.details.activityType; }
  get address() { return this.details.address; }
  get neighborhood() { return this.details.neighborhood; }
  get description() { return this.details.description; }
  get duration() { return this.details.duration; }
  get coordinates() { return this.details.coordinates; }
  get date() { return this.details.date; }
  get rating() { return this.details.rating; }
}

export const activities = [
  new Activity({
    id: 'palace', activityName: 'Palace of Fine Arts', activityType: 'Culture',
    address: '3601 Lyon St, San Francisco, CA', neighborhood: 'Marina District', duration: 45,
    description: 'Follow the lagoon past grand columns and eucalyptus trees, then walk beneath the open-air rotunda. The grounds are an easy stop for a quiet stroll or a few photos.',
    coordinates: { latitude: 37.8029, longitude: -122.4484 },
  }),
  new Activity({
    id: 'crissy', activityName: 'Crissy Field', activityType: 'Outdoors',
    address: '1199 E Beach, San Francisco, CA', neighborhood: 'Presidio', duration: 60,
    description: 'Walk the waterfront promenade for views of the Golden Gate Bridge, then stop at East Beach or watch birds around the restored tidal marsh.',
    coordinates: { latitude: 37.8043, longitude: -122.4598 },
  }),
  new Activity({
    id: 'ferry', activityName: 'Ferry Building Marketplace', activityType: 'Food & drink',
    address: '1 Ferry Building, San Francisco, CA', neighborhood: 'Embarcadero', duration: 60,
    description: 'Explore local bakeries, coffee shops and food stalls inside the historic ferry terminal, then take your pick outside for a view of the bay.',
    coordinates: { latitude: 37.7955, longitude: -122.3937 },
  }),
  new Activity({
    id: 'sfmoma', activityName: 'SFMOMA', activityType: 'Culture',
    address: '151 3rd St, San Francisco, CA', neighborhood: 'SoMa', duration: 120,
    description: 'Spend time with modern and contemporary art across the museum’s galleries, then step onto the sculpture terrace. Check current hours and ticket availability before heading out.',
    coordinates: { latitude: 37.7857, longitude: -122.4011 },
  }),
  new Activity({
    id: 'dolores', activityName: 'Mission Dolores Park', activityType: 'Outdoors',
    address: 'Dolores St & 19th St, San Francisco, CA', neighborhood: 'Mission District', duration: 45,
    description: 'Bring a picnic to the grassy hillside for skyline views or make the park a stop on a walk through the Mission.',
    coordinates: { latitude: 37.7596, longitude: -122.4269 },
  }),
  new Activity({
    id: 'tartine', activityName: 'Tartine Bakery', activityType: 'Food & drink',
    address: '600 Guerrero St, San Francisco, CA', neighborhood: 'Mission District', duration: 30,
    description: 'Pick up a pastry or a loaf of country bread at this neighborhood bakery, a short walk from Dolores Park.',
    coordinates: { latitude: 37.7614, longitude: -122.4241 },
  }),
];

export const categories: Category[] = ['Outdoors', 'Culture', 'Food & drink'];

export function findActivity(id: string) {
  return activities.find((activity) => activity.id === id);
}
