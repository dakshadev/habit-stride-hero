export type WorkoutType = "Push" | "Pull" | "Legs" | "Upper" | "Lower" | "Rest";

export const WORKOUT_TYPES: WorkoutType[] = ["Push", "Pull", "Legs", "Upper", "Lower", "Rest"];

export const DEFAULT_SCHEDULE: Record<number, WorkoutType> = {
  // 0 = Sunday ... 6 = Saturday
  1: "Push",
  2: "Pull",
  3: "Legs",
  4: "Rest",
  5: "Upper",
  6: "Lower",
  0: "Rest",
};

export interface Exercise {
  name: string;
  sets: string;
  swap?: string;
}

export interface WorkoutPlan {
  type: WorkoutType;
  subtitle: string;
  muscles: string;
  warmup: string;
  exercises: Exercise[];
  stretches: string;
  tip: string;
  hasAbs: boolean;
}

export const WORKOUTS: Record<Exclude<WorkoutType, "Rest">, WorkoutPlan> = {
  Push: {
    type: "Push",
    subtitle: "Chest, Shoulders, Triceps",
    muscles: "Chest, front & side delts, triceps, abs",
    warmup:
      "2–3 min incline treadmill or rope → 10 arm circles each way → 10 band pull-aparts → 10 push-ups → 2 ramp-up sets on bench.",
    hasAbs: true,
    exercises: [
      { name: "Barbell Bench Press", sets: "4 × 6–8", swap: "Machine chest press or heavy DB press" },
      { name: "Seated DB Shoulder Press", sets: "3 × 8–10", swap: "Machine shoulder press or barbell OHP" },
      { name: "Incline Dumbbell Press", sets: "3 × 8–12", swap: "Incline machine or low-to-high cable fly" },
      { name: "Cable Fly (mid height)", sets: "2 × 12–15", swap: "Pec deck or dumbbell fly" },
      { name: "Dumbbell Lateral Raise", sets: "4 × 12–15", swap: "Cable lateral raise" },
      { name: "Cable Pushdown", sets: "3 × 10–12", swap: "Overhead DB extension or dips" },
      { name: "Cable Crunch (kneeling)", sets: "3 × 12–15", swap: "Weighted crunch / decline crunch" },
      { name: "Hanging Knee Raise", sets: "3 × 12–15", swap: "Captain's chair or lying leg raise" },
    ],
    stretches: "Doorway chest → overhead tricep (each arm) → cross-body shoulder (each arm).",
    tip: "Abs grow like any muscle — add weight to cable crunches over time.",
  },
  Pull: {
    type: "Pull",
    subtitle: "Back, Rear Delts, Biceps",
    muscles: "Lats, mid/upper back, traps, rear delts, biceps, forearms",
    warmup:
      "2–3 min light cardio → 10 arm circles → 10 band pull-aparts → 10 scap pull-ups or dead hang 20 sec → 1–2 ramp-up sets.",
    hasAbs: false,
    exercises: [
      { name: "Pull-Ups", sets: "4 × 6–10", swap: "Lat pulldown, heavy" },
      { name: "Barbell Row", sets: "4 × 8–10", swap: "Chest-supported row or T-bar row" },
      { name: "Seated Cable Row", sets: "3 × 10–12", swap: "One-arm dumbbell row" },
      { name: "Face Pull (rope)", sets: "3 × 15–20", swap: "Bent-over rear delt fly" },
      { name: "Incline Dumbbell Curl", sets: "3 × 8–12", swap: "Barbell or EZ-bar curl" },
      { name: "Hammer Curl", sets: "2 × 10–12", swap: "Cable rope curl" },
    ],
    stretches: "Lat hang 20–30 sec → child's pose → bicep wall stretch → upper trap stretch.",
    tip: "Core works hard stabilizing rows and pull-ups. Recovery matters as much as reps.",
  },
  Legs: {
    type: "Legs",
    subtitle: "Quad Focus + Abs",
    muscles: "Quads, hamstrings, glutes, calves, abs",
    warmup:
      "3 min bike or treadmill → 10 bodyweight squats → 10 walking lunges → 10 leg swings each leg → 2–3 ramp-up sets of squats.",
    hasAbs: true,
    exercises: [
      { name: "Barbell Back Squat", sets: "4 × 6–8", swap: "Hack squat or leg press" },
      { name: "Leg Press", sets: "3 × 10–12", swap: "Goblet squat or hack squat" },
      { name: "Seated Leg Curl", sets: "3 × 10–12", swap: "Lying leg curl or DB RDL" },
      { name: "Leg Extension", sets: "2 × 12–15", swap: "Sissy squat or slow walking lunges" },
      { name: "Standing Calf Raise", sets: "4 × 12–15", swap: "Calf press on leg press" },
      { name: "Ab Wheel Rollout", sets: "3 × 8–12", swap: "Plank walk-outs or long-lever plank" },
      { name: "Weighted Russian Twist", sets: "3 × 12 / side", swap: "Cable woodchop or side plank" },
    ],
    stretches: "Quad → hamstring reach → hip flexor lunge → figure-4 glute → wall calf.",
    tip: "Rollouts and twists hit the deep core — what makes abs look 3D.",
  },
  Upper: {
    type: "Upper",
    subtitle: "Whole Upper Body + Abs",
    muscles: "Chest, back, shoulders, arms, abs",
    warmup:
      "2–3 min light cardio → 10 arm circles → 10 push-ups → 10 band pull-aparts → 1 ramp-up set of first two lifts.",
    hasAbs: true,
    exercises: [
      { name: "Standing Barbell OHP", sets: "4 × 6–8", swap: "Seated DB shoulder press" },
      { name: "Lat Pulldown", sets: "4 × 8–10", swap: "Kneeling one-arm pulldown" },
      { name: "Flat Dumbbell Press", sets: "3 × 8–12", swap: "Machine chest press" },
      { name: "Chest-Supported DB Row", sets: "3 × 10–12", swap: "Machine row or cable row" },
      { name: "EZ Curl + Skullcrusher (SS)", sets: "3 × 10–12 ea", swap: "DB curl + cable pushdown" },
      { name: "Weighted Decline Sit-Up", sets: "3 × 10–15", swap: "Cable crunch or machine crunch" },
      { name: "Plank", sets: "3 × 45–60 sec", swap: "RKC plank or dead bug" },
    ],
    stretches: "Doorway chest → lat stretch → cross-body shoulder → overhead tricep.",
    tip: "OHP first while you're fresh — hardest lift to progress.",
  },
  Lower: {
    type: "Lower",
    subtitle: "Posterior Chain Focus",
    muscles: "Glutes, hamstrings, quads, calves, lower back, grip",
    warmup:
      "3 min light cardio → 10 bodyweight squats → 10 glute bridges → 10 leg swings each leg → 2–3 ramp-up sets of deadlifts.",
    hasAbs: false,
    exercises: [
      { name: "Barbell Deadlift", sets: "3 × 5–6", swap: "Trap-bar deadlift or rack pulls" },
      { name: "Bulgarian Split Squat", sets: "3 × 8–10 ea", swap: "Walking lunges or single-leg press" },
      { name: "Barbell Hip Thrust", sets: "3 × 10–12", swap: "Machine hip thrust or heavy glute bridge" },
      { name: "Lying Leg Curl", sets: "3 × 10–12", swap: "Seated leg curl or Nordic negatives" },
      { name: "Seated Calf Raise", sets: "4 × 15–20", swap: "Standing calf raise" },
    ],
    stretches: "Hamstring reach → figure-4 glute → hip flexor lunge → calf → gentle spinal twist.",
    tip: "No abs today — deadlifts and thrusts brace the core hard already.",
  },
};

export const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const DAY_NAMES_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function ymd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
