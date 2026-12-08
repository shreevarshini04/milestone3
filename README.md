# TaskFlow — Task Management System

A beginner-friendly full-stack task manager. The frontend uses **HTML, CSS and vanilla JavaScript**. The backend uses **Node.js, Express, Mongoose and MongoDB**.

## Features
- Create, view, edit and delete tasks
- Task title, description, status, priority and due date
- Search by title
- Filter by status and priority
- Sort by newest, oldest or due date
- Dashboard counts for total, pending, in-progress and completed tasks
- Input validation, JSON errors and persistent MongoDB storage
- Responsive browser interface

## Requirements
Install Node.js (LTS) and MongoDB Community Server, or create a MongoDB Atlas database.

## Run locally
1. Extract the ZIP and open the `task-management-system` folder in VS Code.
2. Open the terminal in that folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy `.env.example` and rename the copy to `.env`.
5. For local MongoDB, keep this value in `.env`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/task_management
   ```
   For MongoDB Atlas, replace the URI with your Atlas connection string. Do not share or commit `.env`.
6. Start the server:
   ```bash
   npm run dev
   ```
7. Open **http://localhost:5000** in your browser.

The MongoDB service must be running before starting the application.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check server |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats` | Task summary |

Query examples:
- `/api/tasks?status=Pending`
- `/api/tasks?priority=High`
- `/api/tasks?search=assignment`
- `/api/tasks?sort=latest`
- `/api/tasks?sort=oldest`
- `/api/tasks?sort=dueDate`

### Example POST body
```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-10"
}
```

## Postman testing
Import `postman/TaskFlow.postman_collection.json` into Postman. Run the health check first, then create a task. The collection saves the created task ID for the single-task, update and delete requests. Set the collection variable `baseUrl` to `http://localhost:5000` if needed.

## Project structure
```text
task-management-system/
├── config/db.js
├── controllers/taskController.js
├── middleware/errorMiddleware.js
├── models/taskModel.js
├── postman/TaskFlow.postman_collection.json
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── routes/taskRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## GitHub safety
Commit `.env.example`, but never commit `.env` or `node_modules`. Add meaningful commits as you complete each feature.

## Deployment
Create a MongoDB Atlas database, set `MONGODB_URI` and `NODE_ENV`/`PORT` environment variables in your hosting provider, and deploy the repository to Render or Railway. Do not put credentials in source code. After deployment, test the live `/api/health` and API endpoints.

## AI usage note
AI assistance was used to create a starter structure, explain code and support debugging. Review, run, test and understand every file before submitting. Adapt the project and README to reflect your own work and your trainer's requirements.
