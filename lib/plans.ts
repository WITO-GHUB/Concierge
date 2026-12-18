import { activities, findActivity, type Activity, type Category, type Coordinates } from './activities';

export type PlanData = { id: string; name: string; date: string; activityIds: string[] };

export class RouteMap {
  constructor(readonly stops: readonly Activity[]) {}

  calculateDistance() {
    return this.stops.slice(1).reduce((total, stop, index) => {
      return total + distanceBetween(this.stops[index].coordinates, stop.coordinates);
    }, 0);
  }

  calculateTime() {
    return Math.ceil(this.calculateDistance() / 3 * 60);
  }

  get directionsUrl() {
    const first = this.stops[0];
    const last = this.stops[this.stops.length - 1];
    if (!first || !last) return undefined;
    if (first === last) {
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(first.address)}`;
    }
    const waypoints = this.stops.slice(1, -1).map((stop) => stop.address).join('|');
    return 'https://www.google.com/maps/dir/?api=1&travelmode=walking'
      + `&origin=${encodeURIComponent(first.address)}&destination=${encodeURIComponent(last.address)}`
      + (waypoints ? `&waypoints=${encodeURIComponent(waypoints)}` : '');
  }
}

function distanceBetween(from: Coordinates, to: Coordinates) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const lat = radians(to.latitude - from.latitude);
  const lon = radians(to.longitude - from.longitude);
  const arc = Math.sin(lat / 2) ** 2
    + Math.cos(radians(from.latitude)) * Math.cos(radians(to.latitude)) * Math.sin(lon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(Math.min(1, arc)));
}

export class Plan {
  readonly activities: Activity[];
  readonly map: RouteMap;

  constructor(readonly data: PlanData) {
    this.activities = data.activityIds.flatMap((id) => {
      const activity = findActivity(id);
      return activity ? [activity] : [];
    });
    this.map = new RouteMap(this.activities);
  }

  get address() { return this.activities[0]?.address; }
  get numEvents() { return this.activities.length; }
  get miles() { return this.map.calculateDistance(); }
  get travelMinutes() { return this.map.calculateTime(); }
  get eta() {
    return this.activities.reduce((total, activity) => total + activity.duration, this.travelMinutes);
  }

  shareText() {
    return [
      `${this.data.name}${this.data.date ? ` · ${this.data.date}` : ''}`,
      ...this.activities.map((activity, index) => `${index + 1}. ${activity.activityName} — ${activity.address}`),
      this.map.directionsUrl,
    ].filter(Boolean).join('\n');
  }
}

export function randomizePlan(category: Category | undefined, count: number) {
  const pool = activities.filter((activity) => !category || activity.activityType === category);
  const chosen: Activity[] = [];
  while (pool.length && chosen.length < count) {
    const index = Math.floor(Math.random() * pool.length);
    chosen.push(...pool.splice(index, 1));
  }
  return chosen;
}

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return [hours ? `${hours} hr` : '', remaining || !hours ? `${remaining} min` : ''].filter(Boolean).join(' ');
}
