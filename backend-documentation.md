# QU-EMS Backend Architecture & API Documentation

## 1. Technology Stack

The QU-EMS backend is a robust, modular web application built using modern Python frameworks to ensure high performance, scalability, and developer productivity.

### Core Technologies
- **Python 3.10+**: The primary programming language.
- **FastAPI**: A modern, fast (high-performance) web framework for building APIs with Python based on standard Python type hints. Selected for its built-in OpenAPI documentation, asynchronous capabilities, and excellent developer experience.
- **SQLAlchemy (Async)**: The Python SQL toolkit and Object Relational Mapper. Used in asynchronous mode (`ext.asyncio`) to ensure non-blocking database queries, crucial for handling high concurrency.
- **Pydantic V2**: Used heavily for data validation and settings management using Python type annotations. Defines API request/response schemas.
- **SQLite / PostgreSQL**: The database layer. SQLite is used for local development, with seamless transition to PostgreSQL for production environments via SQLAlchemy dialects.
- **Alembic**: Lightweight database migration tool for usage with SQLAlchemy.

### Security & Authentication
- **Passlib**: For secure password hashing (using `bcrypt` algorithm).
- **PyJWT**: For generating and validating JSON Web Tokens (JWT) for stateless user authentication and role-based access control (RBAC).

---

## 2. Architectural Patterns

The application follows a clean, layered architecture separating concerns across different modules.

### Layered Architecture
1. **Routing Layer (`routers/`)**: Defines the API endpoints (`@router.get`, `@router.post`, etc.). Responsible for HTTP request parsing, input validation (via Pydantic), and returning HTTP responses. It delegates business logic to the service layer.
2. **Service Layer (`services/` - optional but recommended for complex logic)**: Contains the core business logic. It orchestrates interactions between different repositories/models.
3. **Data Access Layer (`models/` & `database.py`)**: 
    - `models/`: Contains the SQLAlchemy ORM definitions (`Base.metadata`).
    - `schemas/` (Pydantic): Represents the data transfer objects (DTOs) used to validate incoming API data and serialize outgoing data.
4. **Dependencies (`dependencies.py`)**: Utilizes FastAPI's powerful dependency injection system to handle:
    - Database session lifecycle (yielding `AsyncSession`).
    - Authentication and Authorization (e.g., `get_current_user`, `get_current_admin`).

### Core Entities (Models)
- **User**: Represents Students, Teachers, Volunteers, and Admins. Handles authentication credentials and RBAC roles.
- **Event**: Core entity representing a campus event. Includes metadata (capacity, bounty, status) stored via JSON serialization in descriptions or separate columns.
- **EventRegistration**: Tracks student registrations to events. Includes attendance status and timestamps.
- **EventAssignment**: Tracks task assignments and credit (bounty/EXP) approvals for Volunteers and Teachers.

---

## 3. Key Methodologies & Implementations

### Asynchronous I/O
The entire request lifecycle, from HTTP routing to database querying, is fully asynchronous.
```python
@router.get("/events")
async def get_events(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Event))
    return result.scalars().all()
```
This design allows the server to handle thousands of concurrent connections efficiently, which is critical during peak event registration windows.

### Role-Based Access Control (RBAC)
Security is enforced using JWTs and FastAPI dependency injection. Routes are protected based on user roles:
- `get_current_user`: Ensures the user is authenticated.
- `require_role(allowed_roles=["ADMIN", "TEACHER"])`: A factory dependency that checks the user's role against a list of permitted roles before allowing access to an endpoint.

### Metadata Handling
To provide flexibility without altering the database schema frequently, the system encodes complex event metadata (e.g., capacity, registered counts, bounty, UI accent colors) into a serialized JSON string within the `description` or a dedicated `metadata` column. The frontend decodes this string.

### Seamless Database Migrations
Changes to the SQLAlchemy models are tracked using Alembic. Developers generate migration scripts (`alembic revision --autogenerate`) and apply them (`alembic upgrade head`) to keep the database schema in sync with the codebase without data loss.

---

## 4. API Structure Overview

The API is structured around RESTful principles:

- **Auth**
  - `POST /api/auth/register`: Create a new user.
  - `POST /api/auth/login`: Authenticate and receive an access token.
  
- **Events**
  - `GET /api/events/`: List all public/verified events.
  - `POST /api/events/`: (Admin/Teacher) Create a new event.
  - `GET /api/events/{event_id}`: Retrieve event details.
  
- **Registrations (Students)**
  - `POST /api/registrations/`: Register for an event.
  - `GET /api/registrations/my-tickets`: Get user's registered events.
  
- **Attendance & Assignments (Volunteers/Teachers)**
  - `POST /api/attendance/mark`: Mark a student present (QR scan integration).
  - `GET /api/assignments/`: Get pending approvals for Teachers.

*Detailed interactive documentation is automatically generated by FastAPI and available at `/docs` (Swagger UI) or `/redoc` when running the backend.*
