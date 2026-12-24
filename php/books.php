<?php
// books.php  -  returns all books as JSON
require "db.php";

$pdo = getConnection();
if ($pdo == null) {
    // The JavaScript sees the 500 status and uses data/books.json instead
    sendJson(array("error" => "Database connection failed"), 500);
}

$query = $pdo->query("SELECT id, title, author, genre, language, isbn, description, cover_color FROM books ORDER BY title");
sendJson($query->fetchAll(PDO::FETCH_ASSOC));
?>
