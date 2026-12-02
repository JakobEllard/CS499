-- Run in pgAdmin Query Tool while connected to workout_buddy

CREATE TABLE workouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (length(trim(name)) > 0),
  sets INTEGER NOT NULL DEFAULT 0,
  reps INTEGER NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE
);


CREATE TABLE blocks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT NOT NULL CHECK (length(trim(name)) > 0),
  goal         TEXT NOT NULL CHECK (goal IN ('surplus', 'deficit')),
  planned_days INTEGER NOT NULL CHECK (planned_days > 0),
  days         JSONB NOT NULL DEFAULT '[]',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
 
