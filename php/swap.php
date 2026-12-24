<?php
// swap.php  -  book swapping
//   GET  swap.php                      -> everything the swap page needs (JSON)
//   POST action=add | request | respond | delete
require "db.php";

$pdo = connectOrStop();
$me = isset($_SESSION["userId"]) ? (int) $_SESSION["userId"] : 0;

// =====================================================
// GET: listings + my listings + requests
// =====================================================
if ($_SERVER["REQUEST_METHOD"] == "GET") {

    // 1) all open listings (with the status of MY request, if I sent one)
    $query = $pdo->prepare("SELECT l.id, l.title, l.author, l.book_condition, l.wants, l.city, l.created_at,
                                   l.user_id AS owner_id, u.username, u.avatar,
                                   (SELECT status FROM swap_requests r WHERE r.listing_id = l.id AND r.requester_id = ?) AS my_request
                            FROM swap_listings l JOIN users u ON u.id = l.user_id
                            WHERE l.status = 'open' ORDER BY l.id DESC");
    $query->execute(array($me));
    $listings = $query->fetchAll(PDO::FETCH_ASSOC);
    foreach ($listings as $i => $row) {
        $listings[$i]["mine"] = ((int) $row["owner_id"] == $me);
    }

    $result = array("success" => true, "loggedIn" => $me > 0, "listings" => $listings,
                    "mine" => array(), "incoming" => array(), "outgoing" => array());

    if ($me > 0) {
        // 2) my own listings
        $query = $pdo->prepare("SELECT id, title, author, book_condition, wants, city, status FROM swap_listings WHERE user_id = ? ORDER BY id DESC");
        $query->execute(array($me));
        $result["mine"] = $query->fetchAll(PDO::FETCH_ASSOC);

        // 3) requests that other people sent to ME
        //    (the phone number is shown only after I accepted)
        $query = $pdo->prepare("SELECT r.id, r.offered_book, r.message, r.status, l.title, u.id AS user_id, u.username, u.avatar,
                                       IF(r.status = 'accepted', u.phone, NULL) AS phone
                                FROM swap_requests r
                                JOIN swap_listings l ON l.id = r.listing_id
                                JOIN users u ON u.id = r.requester_id
                                WHERE l.user_id = ? ORDER BY r.id DESC");
        $query->execute(array($me));
        $result["incoming"] = $query->fetchAll(PDO::FETCH_ASSOC);

        // 4) requests that I sent to others
        $query = $pdo->prepare("SELECT r.id, r.offered_book, r.status, l.title, l.author, l.user_id AS owner_id, u.username,
                                       IF(r.status = 'accepted', u.phone, NULL) AS phone
                                FROM swap_requests r
                                JOIN swap_listings l ON l.id = r.listing_id
                                JOIN users u ON u.id = l.user_id
                                WHERE r.requester_id = ? ORDER BY r.id DESC");
        $query->execute(array($me));
        $result["outgoing"] = $query->fetchAll(PDO::FETCH_ASSOC);
    }
    sendJson($result);
}

// =====================================================
// POST actions (login needed)
// =====================================================
requirePost();
$userId = requireLogin();
$action = postValue("action");

// ---------- add a book to swap ----------
if ($action == "add") {
    $title     = postValue("title");
    $author    = postValue("author");
    $condition = postValue("condition");
    $wants     = postValue("wants");
    $city      = postValue("city");

    $errors = array();
    if (mb_strlen($title) < 2 || mb_strlen($title) > 100)   { $errors["title"]  = "invalid_title"; }
    if (mb_strlen($author) < 2 || mb_strlen($author) > 80)  { $errors["author"] = "invalid_author"; }
    if (!in_array($condition, array("new", "good", "fair"))) { $errors["condition"] = "invalid_condition"; }
    if (mb_strlen($wants) > 150)                            { $errors["wants"]  = "invalid_wants"; }
    if (mb_strlen($city) > 50)                              { $errors["city"]   = "invalid_city"; }
    if (count($errors) > 0) {
        sendJson(array("success" => false, "errors" => $errors), 400);
    }

    $insert = $pdo->prepare("INSERT INTO swap_listings (user_id, title, author, book_condition, wants, city) VALUES (?, ?, ?, ?, ?, ?)");
    $insert->execute(array($userId, $title, $author, $condition, $wants == "" ? null : $wants, $city == "" ? null : $city));
    sendJson(array("success" => true, "code" => "listing_added"));
}

// ---------- ask for a swap ----------
if ($action == "request") {
    $listingId = postValue("listingId");
    $offered   = postValue("offered");
    $message   = postValue("message");

    if (!preg_match("/^[0-9]+$/", $listingId) || mb_strlen($offered) < 2 || mb_strlen($offered) > 120 || mb_strlen($message) > 255) {
        sendJson(array("success" => false, "code" => "bad_request"), 400);
    }

    $query = $pdo->prepare("SELECT user_id, status FROM swap_listings WHERE id = ?");
    $query->execute(array($listingId));
    $listing = $query->fetch(PDO::FETCH_ASSOC);

    if (!$listing || $listing["status"] != "open") {
        sendJson(array("success" => false, "code" => "listing_closed"), 404);
    }
    if ((int) $listing["user_id"] == $userId) {
        sendJson(array("success" => false, "code" => "own_listing"), 409);
    }

    $check = $pdo->prepare("SELECT id FROM swap_requests WHERE listing_id = ? AND requester_id = ?");
    $check->execute(array($listingId, $userId));
    if ($check->fetch()) {
        sendJson(array("success" => false, "code" => "already_requested"), 409);
    }

    $insert = $pdo->prepare("INSERT INTO swap_requests (listing_id, requester_id, offered_book, message) VALUES (?, ?, ?, ?)");
    $insert->execute(array($listingId, $userId, $offered, $message == "" ? null : $message));
    sendJson(array("success" => true, "code" => "request_sent"));
}

// ---------- the owner accepts or declines ----------
if ($action == "respond") {
    $requestId = postValue("requestId");
    $decision  = postValue("decision");

    if (!preg_match("/^[0-9]+$/", $requestId) || !in_array($decision, array("accept", "decline"))) {
        sendJson(array("success" => false, "code" => "bad_request"), 400);
    }

    // the request must belong to one of MY listings and still be pending
    $query = $pdo->prepare("SELECT r.id, r.listing_id FROM swap_requests r
                            JOIN swap_listings l ON l.id = r.listing_id
                            WHERE r.id = ? AND l.user_id = ? AND r.status = 'pending'");
    $query->execute(array($requestId, $userId));
    $request = $query->fetch(PDO::FETCH_ASSOC);
    if (!$request) {
        sendJson(array("success" => false, "code" => "bad_request"), 404);
    }

    if ($decision == "accept") {
        $pdo->prepare("UPDATE swap_requests SET status = 'accepted' WHERE id = ?")->execute(array($requestId));
        // the book is swapped, so the other pending requests are declined
        $pdo->prepare("UPDATE swap_requests SET status = 'declined' WHERE listing_id = ? AND id != ? AND status = 'pending'")
            ->execute(array($request["listing_id"], $requestId));
        $pdo->prepare("UPDATE swap_listings SET status = 'swapped' WHERE id = ?")->execute(array($request["listing_id"]));
        sendJson(array("success" => true, "code" => "request_accepted"));
    }

    $pdo->prepare("UPDATE swap_requests SET status = 'declined' WHERE id = ?")->execute(array($requestId));
    sendJson(array("success" => true, "code" => "request_declined"));
}

// ---------- delete my listing ----------
if ($action == "delete") {
    $listingId = postValue("listingId");
    if (!preg_match("/^[0-9]+$/", $listingId)) {
        sendJson(array("success" => false, "code" => "bad_request"), 400);
    }
    $pdo->prepare("DELETE FROM swap_listings WHERE id = ? AND user_id = ?")->execute(array($listingId, $userId));
    sendJson(array("success" => true, "code" => "listing_deleted"));
}

sendJson(array("success" => false, "code" => "bad_request"), 400);
?>
