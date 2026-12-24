-- =====================================================
-- ReadTogether database  (version 2)
-- Import this file (phpMyAdmin > Import).
-- WARNING: it deletes the old "readtogether" database and creates it again.
-- =====================================================

DROP DATABASE IF EXISTS readtogether;
CREATE DATABASE readtogether CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE readtogether;

-- Table 1: users
CREATE TABLE users (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  full_name      VARCHAR(60)  NOT NULL,
  username       VARCHAR(20)  NOT NULL UNIQUE,
  email          VARCHAR(100) NOT NULL UNIQUE,
  phone          VARCHAR(20)  DEFAULT NULL,
  avatar         VARCHAR(120) DEFAULT NULL,      -- path of the profile picture
  password_hash  VARCHAR(255) NOT NULL,          -- never store the real password
  favorite_genre VARCHAR(30)  DEFAULT NULL,
  last_seen      DATETIME     DEFAULT NULL,      -- updated while the user is on the site (shows who is online)
  created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- Table 2: books (the cover image is loaded from the ISBN)
CREATE TABLE books (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  title       VARCHAR(100) NOT NULL,
  author      VARCHAR(80)  NOT NULL,
  genre       VARCHAR(30)  NOT NULL,
  language    VARCHAR(2)   NOT NULL DEFAULT 'en',
  isbn        VARCHAR(13)  NOT NULL,
  description VARCHAR(255) NOT NULL,
  cover_color VARCHAR(7)   NOT NULL              -- shown if the cover image is missing
);

-- Table 3: reading groups
CREATE TABLE reading_groups (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(60)  NOT NULL,
  book_id     INT          NOT NULL,
  description VARCHAR(255) NOT NULL,
  max_members INT          NOT NULL DEFAULT 20,
  start_date  DATE         NOT NULL,
  created_by  INT          DEFAULT NULL,
  FOREIGN KEY (book_id)    REFERENCES books(id),
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Table 4: who joined which group
CREATE TABLE group_members (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  group_id  INT NOT NULL,
  user_id   INT NOT NULL,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (group_id, user_id),
  FOREIGN KEY (group_id) REFERENCES reading_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)  REFERENCES users(id) ON DELETE CASCADE
);

-- Table 5: chat messages
--   room = 'general'  |  'book-<book id>'  |  'dm-<smaller user id>-<bigger user id>' (private chat)
CREATE TABLE chat_messages (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  room       VARCHAR(30)  NOT NULL,
  user_id    INT          NOT NULL,
  message    VARCHAR(500) NOT NULL,
  created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  INDEX (room, id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table 5b: the last message each user has read in a room (for the unread counter)
CREATE TABLE chat_reads (
  user_id      INT         NOT NULL,
  room         VARCHAR(30) NOT NULL,
  last_read_id INT         NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, room),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table 5c: the personal shelf (drag and drop page): want / reading / finished
CREATE TABLE user_books (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  user_id  INT NOT NULL,
  book_id  INT NOT NULL,
  status   ENUM('want','reading','finished') NOT NULL DEFAULT 'want',
  added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, book_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Table 6: books that users want to swap
CREATE TABLE swap_listings (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT          NOT NULL,
  title          VARCHAR(100) NOT NULL,
  author         VARCHAR(80)  NOT NULL,
  book_condition ENUM('new','good','fair') NOT NULL DEFAULT 'good',
  wants          VARCHAR(150) DEFAULT NULL,       -- what the owner would like in return
  city           VARCHAR(50)  DEFAULT NULL,
  status         ENUM('open','swapped') NOT NULL DEFAULT 'open',
  created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table 7: swap requests (one user asks the owner for a swap)
CREATE TABLE swap_requests (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  listing_id    INT          NOT NULL,
  requester_id  INT          NOT NULL,
  offered_book  VARCHAR(120) NOT NULL,            -- the book the requester offers
  message       VARCHAR(255) DEFAULT NULL,
  status        ENUM('pending','accepted','declined') NOT NULL DEFAULT 'pending',
  created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (listing_id, requester_id),
  FOREIGN KEY (listing_id)   REFERENCES swap_listings(id) ON DELETE CASCADE,
  FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Sample books (real books, real ISBNs)
INSERT INTO books (title, author, genre, language, isbn, description, cover_color) VALUES
('The Alchemist',                      'Paulo Coelho',        'Fiction',         'en', '9780062315007', 'A shepherd boy follows his dream across the desert in search of treasure.', '#c77d2e'),
('Atomic Habits',                      'James Clear',         'Self-Help',       'en', '9780735211292', 'A practical guide to building good habits through tiny daily changes.', '#d9480f'),
('1984',                               'George Orwell',       'Dystopian',       'en', '9780451524935', 'A man struggles to think freely in a society watched by Big Brother.', '#8b2e2e'),
('Sapiens',                            'Yuval Noah Harari',   'History',         'en', '9780062316097', 'A sweeping story of how humans came to dominate the planet.', '#4a6fa5'),
('The Hobbit',                         'J.R.R. Tolkien',      'Fantasy',         'en', '9780547928227', 'Bilbo Baggins leaves his quiet home to join a band of dwarves on a quest.', '#3f7d4e'),
('Clean Code',                         'Robert C. Martin',    'Technology',      'en', '9780132350884', 'Learn how to write code that other people can read and maintain.', '#5b4b8a'),
('Pride and Prejudice',                'Jane Austen',         'Romance',         'en', '9780141439518', 'Elizabeth Bennet and Mr. Darcy must overcome pride and first impressions.', '#b5547a'),
('Dune',                               'Frank Herbert',       'Science Fiction', 'en', '9780441172719', 'A young heir must survive politics and war on a desert planet.', '#a8742a'),
('To Kill a Mockingbird',              'Harper Lee',          'Fiction',         'en', '9780061120084', 'A girl in the American South watches her father defend an innocent man.', '#2f6f8f'),
('The Great Gatsby',                   'F. Scott Fitzgerald', 'Fiction',         'en', '9780743273565', 'A mysterious millionaire chases a lost love in 1920s New York.', '#0f766e'),
('Harry Potter and the Sorcerer''s Stone', 'J.K. Rowling',    'Fantasy',         'en', '9780590353427', 'An orphan discovers he is a wizard and starts school at Hogwarts.', '#7c2d12'),
('The Pragmatic Programmer',           'Andrew Hunt, David Thomas', 'Technology','en', '9780135957059', 'Practical advice and habits for becoming a better software developer.', '#1d4ed8'),
('Thinking, Fast and Slow',            'Daniel Kahneman',     'Psychology',      'en', '9780374533557', 'How two systems of thinking shape our decisions and mistakes.', '#b91c1c'),
('Deep Work',                          'Cal Newport',         'Self-Help',       'en', '9781455586691', 'Why focus is rare and valuable, and how to train it.', '#334155'),
('The Little Prince',                  'Antoine de Saint-Exupery', 'Fiction',    'en', '9780156012195', 'A pilot meets a small prince who has travelled from another planet.', '#0e7490'),
('Crime and Punishment',               'Fyodor Dostoevsky',   'Classic',         'en', '9780143058144', 'A poor student commits a crime and is haunted by his conscience.', '#6b21a8'),
('Man''s Search for Meaning',          'Viktor E. Frankl',    'Psychology',      'en', '9780807014295', 'A survivor of the camps explains how people find purpose in suffering.', '#475569'),
('Palace Walk',                        'Naguib Mahfouz',      'Classic',         'en', '9780385264662', 'The first book of the Cairo Trilogy follows one family in 1917 Cairo.', '#92400e'),
('The Yacoubian Building',             'Alaa Al Aswany',      'Fiction',         'en', '9780060878139', 'Residents of a Cairo apartment building face love, power and change.', '#9a3412'),
('Introduction to Algorithms',         'Cormen, Leiserson, Rivest, Stein', 'Technology', 'en', '9780262046305', 'The classic university textbook on algorithms and data structures.', '#1e3a8a');

INSERT INTO reading_groups (name, book_id, description, max_members, start_date) VALUES
('Midnight Alchemists', 1,  'A relaxed group discussing one chapter every week.',            20, '2027-01-10'),
('Habit Builders',      2,  'Read together, then share the habit you tried that week.',     15, '2027-01-17'),
('Dystopia Club',       3,  'Deep discussions about freedom, power and truth.',             12, '2027-02-01'),
('Code Craft Circle',   6,  'For students and developers who want to write cleaner code.',  10, '2027-02-08'),
('Cairo Stories',       18, 'Reading Mahfouz together and talking about old Cairo.',        15, '2027-02-15');
