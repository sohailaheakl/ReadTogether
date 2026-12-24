# ReadTogether

A bilingual social reading web app that helps readers discover books, join reading groups, chat with other readers, organize a personal shelf, and arrange book swaps.

**Languages:** English and Arabic (including right-to-left layout)  
**Stack:** HTML, CSS, JavaScript, PHP, and MySQL  
**Project type:** Local web application / learning project

## Features

- Browse a seeded book catalogue with search, filters, cover previews, and book details.
- Create and join reading groups, with a focus timer for group reading sessions.
- Use community, book-specific, and private chat rooms.
- Organize books into Want to Read, Currently Reading, and Finished shelves.
- List books for swapping and send or respond to swap requests.
- Register, sign in, and edit a profile, including an optional avatar.
- Switch between English and Arabic, light and dark themes.
- Use the built-in keyword-based reading helper.

## Requirements

- XAMPP (Apache, PHP, and MySQL/MariaDB)
- A modern browser with JavaScript enabled

This project uses PHP endpoints and a MySQL database. Opening the HTML files directly from disk will not enable the account, chat, group, shelf, or swap features.

## Run locally with XAMPP

1. Start **Apache** and **MySQL** in the XAMPP Control Panel.
2. Copy this project folder into XAMPP's `htdocs` directory. The expected path is:

   ```text
   C:\xampp\htdocs\ReadTogether
   ```

3. In phpMyAdmin, import [`database/schema.sql`](database/schema.sql) to create and seed the `readtogether` database.
   > **Important:** The SQL file starts with `DROP DATABASE IF EXISTS readtogether`. Importing it deletes an existing database with that name before recreating it. Back up any data you need first.
4. If your local MySQL settings differ from the XAMPP defaults, update the connection values near the top of [`php/db.php`](php/db.php). The included `root` user with an empty password is intended only for a local XAMPP setup.
5. Open the app in your browser:

   ```text
   http://localhost/ReadTogether/index.html
   ```

   If Apache uses a different port, include that port in the URL (for example, `http://localhost:8080/ReadTogether/index.html`).

## Project structure

```text
ReadTogether/
├── css/             Shared responsive styles, themes, and RTL layout
├── data/            Seed catalogue data
├── database/        MySQL schema and sample records
├── js/              Page behavior, validation, chat, timer, and translations
├── php/             PHP endpoints for accounts and application features
├── uploads/         Avatar upload directory and Apache access rules
├── *.html           Application pages
└── README.md
```

## Main pages

| Page | Purpose |
| --- | --- |
| `index.html` | Home page and project overview |
| `books.html` | Browse and filter books |
| `groups.html` | Find or manage reading groups and use the reading timer |
| `chat.html` | Community, book-room, and private conversations |
| `shelf.html` | Organize a personal reading shelf |
| `swap.html` | List books and manage swap requests |
| `account.html` | View and update a profile |
| `login.html` / `register.html` | Sign in or create an account |

## Notes

- The reading helper is keyword-based; it does not use an AI service.
- Book cover previews load from external book catalogue services and need an internet connection. The app does not host book files.
- The reading timer is stored in the browser.
- The database setup is designed for local development. This repository is not a production deployment guide; review authentication, session, database, and upload configuration before exposing a server publicly.

## Author

Sohaila Heakl
