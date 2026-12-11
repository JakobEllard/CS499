# CS499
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