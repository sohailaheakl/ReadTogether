<?php
// shelf.php  -  the personal shelf (the drag and drop page)
//   GET  shelf.php                           -> my books and their status
//   POST action=set    (bookId, status)      -> put a book on a shelf / move it
//   POST action=remove (bookId)              -> take it off the shelf
require "db.php";

$userId = requireLogin();
$pdo = connectOrStop();

if ($_SERVER["REQUEST_METHOD"] == "GET") {
    $query = $pdo->prepare("SELECT book_id, status FROM user_books WHERE user_id = ?");
    $query->execute(array($userId));
    $items = $query->fetchAll(PDO::FETCH_ASSOC);
    foreach ($items as $i => $item) {
        $items[$i]["book_id"] = (int) $item["book_id"];
    }
    sendJson(array("success" => true, "items" => $items));
}

requirePost();
$action = postValue("action");
$bookId = postValue("bookId");

if (!preg_match("/^[0-9]+$/", $bookId)) {
    sendJson(array("success" => false, "code" => "bad_request"), 400);
}

if ($action == "set") {
    $status = postValue("status");
    if (!in_array($status, array("want", "reading", "finished"))) {
        sendJson(array("success" => false, "code" => "bad_request"), 400);
    }

    $check = $pdo->prepare("SELECT id FROM books WHERE id = ?");
    $check->execute(array($bookId));
    if (!$check->fetch()) {
        sendJson(array("success" => false, "code" => "bad_request"), 404);
    }

    // insert, or update the status if the book is already on the shelf
    $save = $pdo->prepare("INSERT INTO user_books (user_id, book_id, status) VALUES (?, ?, ?)
                           ON DUPLICATE KEY UPDATE status = VALUES(status)");
    $save->execute(array($userId, $bookId, $status));
    sendJson(array("success" => true, "code" => "shelf_saved"));
}

if ($action == "remove") {
    $pdo->prepare("DELETE FROM user_books WHERE user_id = ? AND book_id = ?")->execute(array($userId, $bookId));
    sendJson(array("success" => true, "code" => "shelf_removed"));
}

sendJson(array("success" => false, "code" => "bad_request"), 400);
?>
