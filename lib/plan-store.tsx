import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Activity } from './activities';
import { Plan, type PlanData } from './plans';

type PlanState = { plans: PlanData[]; currentId: string | null };
const empty: PlanState = { plans: [], currentId: null };

type PlanStore = {
  ready: boolean;
  storageError: string;
  plans: Plan[];
  current: Plan | undefined;
  createPlan: (name: string, date: string, stops?: Activity[]) => void;
  selectPlan: (id: string) => void;
  addToNewPlan: (activity: Activity) => void;
  addToCurrentPlan: (activity: Activity) => void;
  removeFromPlan: (activity: Activity) => void;
  replaceStops: (stops: Activity[]) => void;
};

const PlanContext = createContext<PlanStore | null>(null);

export function PlanProvider({ owner, children }: { owner: string; children: ReactNode }) {
  const [state, setState] = useState(empty);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState('');
  const latest = useRef(empty);
  const pending = useRef(Promise.resolve());
  const key = `concierge.plans.${owner}`;

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(key).then((raw) => {
      if (!active) return;
      const saved: PlanState = raw ? JSON.parse(raw) : empty;
      latest.current = saved;
      setState(saved);
      setReady(true);
    }).catch(() => {
      if (active) setStorageError('Saved plans could not be loaded. Return to the welcome screen and try again.');
    });
    return () => { active = false; };
  }, [key]);

  function updateState(update: (previous: PlanState) => PlanState) {
    if (!ready) return;
    const previous = latest.current;
    const next = update(previous);
    if (previous === next) return;
    latest.current = next;
    setState(next);
    pending.current = pending.current.then(async () => {
      try {
        await AsyncStorage.setItem(key, JSON.stringify(next));
        setStorageError('');
      } catch {
        setStorageError('Changes could not be saved on this device. Make another edit to retry.');
      }
    });
  }

  function create(name: string, date: string, stops: Activity[] = [], onlyWithoutCurrent = false) {
    updateState((previous) => {
      if (onlyWithoutCurrent && previous.currentId) return previous;
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
      const plan = { id, name: name.trim() || 'New outing', date, activityIds: stops.map((stop) => stop.id) };
      return { plans: [plan, ...previous.plans], currentId: id };
    });
  }

  function editStops(edit: (ids: string[]) => string[]) {
    updateState((previous) => ({
      ...previous,
      plans: previous.plans.map((plan) => plan.id === previous.currentId
        ? { ...plan, activityIds: edit(plan.activityIds) }
        : plan),
    }));
  }

  const plans = state.plans.map((data) => new Plan(data));
  const current = plans.find((plan) => plan.data.id === state.currentId);

  return (
    <PlanContext.Provider value={{
      ready, storageError, plans, current,
      createPlan: create,
      selectPlan: (id) => updateState((previous) => previous.plans.some((plan) => plan.id === id)
        ? { ...previous, currentId: id }
        : previous),
      addToNewPlan: (activity) => create(`${activity.activityName} outing`, '', [activity]),
      addToCurrentPlan: (activity) => {
        if (!latest.current.currentId) {
          create(`${activity.activityName} outing`, '', [activity], true);
          return;
        }
        editStops((ids) => ids.includes(activity.id) ? ids : [...ids, activity.id]);
      },
      removeFromPlan: (activity) => editStops((ids) => ids.filter((id) => id !== activity.id)),
      replaceStops: (stops) => editStops(() => stops.map((stop) => stop.id)),
    }}>
      {children}
    </PlanContext.Provider>
  );
}

export function usePlans() {
  const plans = useContext(PlanContext);
  if (!plans) throw new Error('PlanProvider is required');
  return plans;
}
