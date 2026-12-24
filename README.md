# ReadTogether

> A social reading web app for discovering books, reading with a group, and sharing the experience.

ReadTogether brings a book community into one place. Readers can explore a book collection, join reading groups, chat with other members, track their reading, and arrange book swaps.

**English and Arabic** · **Responsive layout** · **Light and dark themes**

---

## What you can do

- **Explore books** — browse the catalogue, search and filter titles, and view book details.
- **Read with a group** — join or create reading groups and use a focus timer during a session.
- **Talk with readers** — use community chat, book discussions, and private messages.
- **Keep a reading shelf** — move books between *Want to Read*, *Currently Reading*, and *Finished*.
- **Swap books** — post a book, send a swap request, and respond to requests.
- **Manage your account** — register, sign in, edit your profile, and choose an avatar.
- **Make it yours** — switch languages, use Arabic right-to-left layout, and change the color theme.

## Built with

| Layer | Technologies |
| --- | --- |
| Front end | HTML, CSS, JavaScript |
| Back end | PHP |
| Database | MySQL |
| Local development | XAMPP (Apache and MySQL) |

## Run it locally

This project needs PHP and MySQL. Opening an HTML file directly in a browser will not run the account, chat, group, shelf, or swap features.

1. Install [XAMPP](https://www.apachefriends.org/) and start **Apache** and **MySQL**.
2. Put the project folder in XAMPP's `htdocs` directory. For example:

   ```text
   C:\xampp\htdocs\ReadTogether
   ```

3. Open phpMyAdmin and import [`database/schema.sql`](database/schema.sql).
4. If your local MySQL credentials differ from the XAMPP defaults, update the connection settings near the top of [`php/db.php`](php/db.php).
5. Visit:

   ```text
   http://localhost/ReadTogether/index.html
   ```

   If Apache uses another port, include it in the address, such as `http://localhost:8080/ReadTogether/index.html`.

> **Database note:** `database/schema.sql` drops and recreates the `readtogether` database. Back up any database with that name before importing the file.

## Pages

| Page | What it contains |
| --- | --- |
| `index.html` | Home page |
| `books.html` | Book catalogue |
| `groups.html` | Reading groups and timer |
| `chat.html` | Community and private chat |
| `shelf.html` | Personal reading shelf |
| `swap.html` | Book swap listings and requests |
| `account.html` | Account and profile settings |
| `login.html`, `register.html` | Sign-in and registration |

## Project layout

```text
ReadTogether/
├── css/        Styles, responsive layout, themes, and RTL support
├── data/       Book and group sample data
├── database/   MySQL schema and sample records
├── js/         Page behavior, validation, timer, and translations
├── php/        Account, chat, group, shelf, and swap endpoints
├── uploads/    Avatar upload directory and access rules
├── *.html      Application pages
└── README.md
```

## Notes

- The reading helper responds to keywords; it does not use an AI service.
- Book cover previews come from external services, so they need an internet connection.
- The timer is saved in the browser.
- This is a local development project. Review the server, database, session, and upload configuration before deploying it for public use.

---

**Created by Sohaila Heakl**
