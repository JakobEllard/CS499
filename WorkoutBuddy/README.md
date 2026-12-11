# Workout Buddy
### Setup and run instructions 
-Install PostgreSQL and create the workout_buddy database. Run schema.sql. Run cd server && npm install, copy .env.example to .env, and add your username and password. Run npm run dev in server, then npm install && npm run dev in the project root.
-Requires node.js

### Screenshots
![Create New Training Block](<NewTrainingBlock.png>)  - Create New Training Block
![Training Block Overview](<TrainingBlockOverview.png>) - Training Block Overview
![Edit Set Details](<EditSets.png>)  - Edit set details
![View Reccomended Weight](<ViewRecommendations.png>) - View Reccomendations


### Technologies Used
-VS Code
-Node.js
-Express
-PgAdmin
-PostgreSQL
-React
-Vitest
-Github
-Claude

### Features
-Create a training block with custom name, surplus or deficit, and length
-Create and store workouts of different types and each exercises sets, reps, weight, and RPE
-Make reccomendations based off past sets and current calories (surplus or deficit)

### Known Issues
-Sets cannot be edited, once an exercise or set has been added, it cannot be removed
-Exercise names cannot be added
-past days cannot be edited
-creating more than 1 day ahead causes errors

### AI use statement
Claude was used throughout the coding process to debug and catch numerous minor errors (misspellings mostlty), extensively during the database connection to figure out errors with credentials, and to debug testing (quite a few syntax errors and mispellings)

AI assistance saved many hours of sifting through documentation, double checking spelling, and debugging errors with pgadmin that I would have otherwise been clueless how to fix

### API and database overview
-Express server runs on port 3001 and stores data in postgre sql

-GET uses route "/api/blocks/latest" and returns the most recently created training block, or "null" if none exists POST uses route "/api/blocks" and creates a new block from the setup form PUT uses route "/api/blocks/:id" and saves the block's days (exercises, weights, reps, RPE) | DELETE uses route "/api/blocks/:id" and deletes a block so the user can start a new one

-Invalid input returns "400", a missing block returns "404", and database failures return "500", all with a corresponding error message.

### Database
-One table, "blocks", in a PostgreSQL database named "workout_buddy":

-Columns are as follows: "id" a Unique primary key generated automatically, "name" which is just the name of the training block, "goal" which is just whether or not the block is a surplus or deficit. "planned_days" which is the integer # of days in the block, "days" which is the JSONB for a given day, sets, reps, weight and RPE, and finally created_at is the timestamp and only used to find the latest block.

-The "days" data is nested (days contain exercises, which contain sets) and is always read and saved together with the block. Stored as JSONB to avoid splitting into a ton of tables

### How API and database support the app
-Opening the app: react calls "GET /api/blocks/latest" and shows the saved block -Creating a block: the setup form calls "POST /api/blocks". -Logging workouts: editing weight, reps, or RPE, adding a day, or changing a day type sends "PUT /api/blocks/:id" about half a second after the last change. -Starting over: "Start a new block" calls "DELETE /api/blocks/:id".

### Old live prototype
-everything works locally and my setup instructions should work as intended but I haven't hosted my database online yet so the GitHub pages is only the react front end Live Prototype URL: (https://jakobellard.github.io/CS499/)

### Component Overview & Mock Data: 
-I figured I probably better include a little cheat sheet so you can have something to refer to regarding all the terminology I'm going to be using

Training Block- a typically 8 week progression followed by a deload week where you lower the weight to recover accumulated fatigue Day- an actual day of training, or just one workout Set- a group of single repetitions, for instance, doing 10 bicep curls Rep- a single repetition, one bicep curl RPE- rate of percieved exertion, on a scale from 1-10 of how difficult the set was, used to determine progression Surplus- eating more than maintanence calories to gain fat and muscle, but at a much quicker rate, allowing for faster progression Deficit- eating less than maintenance to lose fat, but also increases mental fatigue and causes progression to slow, sometimes even grinding to a halt

Day types (Upper, Lower, Push, Pull, Legs, Full body) - just a general idea of what excercises I'll be doing, not super strict so i dont have a predetermined set of excercises





## Testing

### Setup
Create a database named workout_buddy_test with the same blocks table as the main database (run schema.sql on it). Tests use the same credentials as server/.env ---  server/tests/setup.js switches the database name to workout_buddy_test

### Automated tests
- API tests using vitest: cd server & npm test
- covered: each response (200, 201, 204, 400, 404), the 100-character name limit, SQL-injection text, and RPE persisting in the database.

### Manual test plan

-# a. Workflow b. Steps c. Expected Result d. Result 

 1 a. Load saved data b. Open the app with an existing block c. block name, goal and logged sets appear d. Pass
 2 a. Create a block b. delete any block, enter a name, choose a goal, click start block c. A block with day 1 appears and is still there after a refresh d.Pass
 3 a. add an exercise b. Type "Bench press" and click add + c. a row with blank sets appears d. Pass
 4 a. Log a set b. Enter weight, reps and rpe, wait one second, refresh c. the same values are still there d.Pass
 5 a. Add a set b. click add set + c. a new set column appears for every exercise  d.Pass
 6 a. Add a day b. click add day + c. Day 2 appears with the previous day's exercises and recommendations d.Pass
 7 a. Switch day type b. On a new day, switch Upper to lower c. loads the last Lower day, or starts blank if there is none d.Pass
 8 a. Persistence b. restart the express server, refresh the browser c. all saved data is still there d.
 9 a. Server down b. stop Express, edit a set c. "could not save your changes" appears d.Pass
 10 a. Start a new block b. click Start a new block and confirm c. the block is deleted and the setup form returns d.Pass

