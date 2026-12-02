# Workout Buddy
setup and run instructions - 
Install PostgreSQL and create the workout_buddy database.
Run schema.sql.
Run cd server && npm install, copy .env.example to .env, and add your username and password.
Run npm run dev in server, then npm install && npm run dev in the project root.

## API and database overview
Express server runs on port 3001 and stores data in postgre sql

GET uses route "/api/blocks/latest" and returns the most recently created training block, or "null" if none exists 
POST uses route "/api/blocks" and creates a new block from the setup form
PUT uses route "/api/blocks/:id" and saves the block's days (exercises, weights, reps, RPE) |
DELETE uses route "/api/blocks/:id" and deletes a block so the user can start a new one

Invalid input returns "400", a missing block returns "404", and database failures return "500", all with a corresponding error message.

### Database

One table, "blocks", in a PostgreSQL database named "workout_buddy":

Columns are as follows: "id" a Unique primary key generated automatically, "name" which is just the name of the training block,
"goal" which is just whether or not the block is a surplus or deficit. "planned_days" which is the integer # of days in the block,
"days" which is the JSONB for a given day, sets, reps, weight and RPE, and finally created_at is the timestamp and only used to find the latest block. 

The "days" data is nested (days contain exercises, which contain sets) and is always read and saved together with the block. Stored as JSONB to avoid splitting into a ton of tables

#### How API and database support the app

-Opening the app: react calls "GET /api/blocks/latest" and shows the saved block
-Creating a block: the setup form calls "POST /api/blocks".
-Logging workouts: editing weight, reps, or RPE, adding a day, or changing a day type sends "PUT /api/blocks/:id" about half a second after the last change.
-Starting over: "Start a new block" calls "DELETE /api/blocks/:id".






##### Old live prototype
everything works locally and my setup instructions should work as intended but I haven't hosted my database online yet so the GitHub pages is not updated
Live Prototype URL: (https://jakobellard.github.io/CS499/)

Component Overview & Mock Data:
I figured I probably better include a little cheat sheet so you can have something to refer to regarding all the terminology I'm going to be using

Training Block- a typically 8 week progression followed by a deload week where you lower the weight to recover accumulated fatigue
Day- an actual day of training, or just one workout
Set- a group of single repetitions, for instance, doing 10 bicep curls
Rep- a single repetition, one bicep curl
RPE- rate of percieved exertion, on a scale from 1-10 of how difficult the set was, used to determine progression
Surplus- eating more than maintanence calories to gain fat and muscle, but at a much quicker rate, allowing for faster progression
Deficit- eating less than maintenance to lose fat, but also increases mental fatigue and causes progression to slow, sometimes even grinding to a halt

Day types (Upper, Lower, Push, Pull, Legs, Full body) - just a general idea of what excercises I'll be doing, not super strict so i dont have a predetermined set of excercises

