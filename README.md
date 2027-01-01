# Corn Flix

**Corn Flix** is a dynamic web application inspired by modern movie streaming platforms. It provides users with an interactive interface to browse movie information while allowing the admin to manage all site content efficiently through a secure admin panel.

---

## Features

###  User Side

-  Browse movie listings with responsive design
-  Search and filter movies dynamically
-  View movie details with posters and descriptions
-  Contact form with dynamic backend message handling
-  FAQ section that can be updated dynamically
-  Authentication system for user login/signup

###  Admin Side

-  Secure Admin Dashboard
-  Add, edit, or remove movies dynamically
-  Manage contact messages and FAQs
-  Upload and manage images via **Cloudinary**
-  Real-time updates reflected on the user side

---
## Note
- **Major changes** : Fix jwt authentication , and auth middleware for admin and user. Earlier it was a demo level project, now it is more secure than previous one as endpoints are now protected with middleware.
##  Tech Stack

| Layer              | Technology                                   |
| :----------------- | :------------------------------------------- |
| **Frontend**       | HTML5, CSS3, JavaScript (ES6), Responsive UI |
| **Backend**        | Node.js, Express.js                          |
| **Database**       | MongoDB (Mongoose ODM)                       |
| **Media Storage**  | Cloudinary                                   |
| **Authentication** | JWT / bcrypt                                 |
| **Deployment**     | Render                                       |

---

## Admin authentication setup

Set `JWT_SECRET` to a strong secret before starting the server. To create the
first admin account, also set `ADMIN_BOOTSTRAP_KEY` and enter that key on the
admin login page. The key is only required while no admin account exists;
subsequent admin sign-ins use the account credentials and receive a one-hour
admin JWT.
