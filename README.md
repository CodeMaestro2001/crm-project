# Multi-Tenant CRM (Django + React)

Production-ready multi-tenant CRM built for the Associate Full Stack Developer Technical Examination.

## Tech Stack
- Backend: Django, Django REST Framework, SimpleJWT
- Frontend: React, TypeScript, Vite, Zustand
- Database: PostgreSQL
- File Storage: AWS S3 (`django-storages`, `boto3`)

## Core Features
- Multi-tenant architecture with strict organization-level data isolation
- Role-based access control (`admin`, `manager`, `staff`)
- JWT authentication (`login`, `refresh`, `me`)
- Company CRUD with logo upload to S3
- Contact CRUD nested under company details
- Activity logging for `CREATE`, `UPDATE`, `DELETE`
- Pagination, search, filtering, soft delete
- Protected frontend routes and centralized API service

## Tenant Isolation Approach
- Every organization is a tenant.
- `Company` and `Contact` include `organization` foreign keys.
- Querysets are scoped by authenticated user's organization.
- ViewSets enforce tenant-scoped query access.
- Users cannot access data from other organizations.

## Role Access Rules
- `Admin`: full access including delete
- `Manager`: create/update access, no delete
- `Staff`: limited write access

## Project Structure
```text
backend/
  apps/
    accounts/
    crm/
    activity/
  config/
frontend/
  src/
    api/
    components/
    pages/
    store/
```

## Local Setup

## 1) Backend Setup
```bash
cd backend
python -m venv venv
venv\Scripts\activate   # Windows
pip install -r requirements.txt
```

Create `backend/.env` from `backend/.env.example` and set values:
```env
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=crm_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432

CORS_ALLOWED_ORIGINS=http://localhost:5173

USE_S3=False
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_STORAGE_BUCKET_NAME=
AWS_S3_REGION_NAME=eu-north-1
```

Run:
```bash
python manage.py migrate
python manage.py runserver
```

## 2) Frontend Setup
```bash
cd frontend
npm install
```

Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Run:
```bash
npm run dev
```

## API Base
- `http://localhost:8000/api/v1`

Key endpoints:
- `POST /auth/register/`
- `POST /auth/login/`
- `POST /auth/refresh/`
- `GET /auth/me/`
- `/companies/`
- `/contacts/`
- `/activity/`

## AWS S3 Integration
- Company logos are stored in S3 using `ImageField`.
- Environment variables are used for AWS credentials.
- No hardcoded AWS credentials in source code.
- Django storage backend switches to S3 when `USE_S3=True`.

Required env vars:
```env
USE_S3=True
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_STORAGE_BUCKET_NAME=your-bucket-name
AWS_S3_REGION_NAME=your-region
```

Bucket access strategy:
- Recommended: private bucket + signed URLs
- For assignment demo, controlled public-read can be used with clear justification

## Production Readiness Notes
- `.env` and secrets are ignored via `.gitignore`
- `.env.example` files are provided
- PostgreSQL-ready settings
- CORS and `ALLOWED_HOSTS` are configurable via env
- Separate development vs production configuration through env values

## Assignment Coverage Checklist
- Multi-tenant isolation
- Role-based permissions
- JWT protected APIs
- Company and contact CRUD
- Validation (email uniqueness per company, phone format)
- Pagination, search, filter, soft delete
- Activity audit log
- S3 logo upload
- React pages:
  - Login
  - Dashboard
  - Companies
  - Company detail with nested contacts
  - Activity log

## Demo Recording Guide (15–20 min)
- System architecture overview
- Authentication flow
- Company and contact CRUD
- Activity logging
- S3 logo upload proof
- Tenant isolation and role enforcement examples

## Security Note
If AWS keys are ever exposed, rotate immediately:
1. Disable old access key
2. Generate new key
3. Update local `.env`
4. Never commit secrets
