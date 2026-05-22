# Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ TASK : creates
    USER ||--o{ ACTIVITY_LOG : triggers
    USER {
        ObjectId _id
        String name
        String email
        String password
        String role
        String status
        Date createdAt
    }
    TASK {
        ObjectId _id
        String title
        String description
        String status
        String priority
        ObjectId user
        Date createdAt
    }
    ACTIVITY_LOG {
        ObjectId _id
        ObjectId user
        String action
        String details
        Date createdAt
    }
```
