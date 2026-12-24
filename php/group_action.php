<?php
// group_action.php  -  create / join / leave a reading group
require "db.php";
requirePost();

$userId = requireLogin();
$pdo = connectOrStop();
$action = postValue("action");

// ---------- JOIN ----------
if ($action == "join") {
    $groupId = postValue("groupId");
    if (!preg_match("/^[0-9]+$/", $groupId)) {
        sendJson(array("success" => false, "code" => "bad_request"), 400);
    }

    // Does the group exist, and is there a free place?
    $query = $pdo->prepare("SELECT max_members, (SELECT COUNT(*) FROM group_members WHERE group_id = ?) AS members FROM reading_groups WHERE id = ?");
    $query->execute(array($groupId, $groupId));
    $group = $query->fetch(PDO::FETCH_ASSOC);

    if (!$group) {
        sendJson(array("success" => false, "code" => "group_missing"), 404);
    }
    if ($group["members"] >= $group["max_members"]) {
        sendJson(array("success" => false, "code" => "group_full"), 409);
    }

    $check = $pdo->prepare("SELECT id FROM group_members WHERE group_id = ? AND user_id = ?");
    $check->execute(array($groupId, $userId));
    if ($check->fetch()) {
        sendJson(array("success" => false, "code" => "already_member"), 409);
    }

    $insert = $pdo->prepare("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)");
    $insert->execute(array($groupId, $userId));
    sendJson(array("success" => true, "code" => "joined"));
}

// ---------- LEAVE ----------
if ($action == "leave") {
    $groupId = postValue("groupId");
    if (!preg_match("/^[0-9]+$/", $groupId)) {
        sendJson(array("success" => false, "code" => "bad_request"), 400);
    }
    $delete = $pdo->prepare("DELETE FROM group_members WHERE group_id = ? AND user_id = ?");
    $delete->execute(array($groupId, $userId));
    sendJson(array("success" => true, "code" => "left"));
}

// ---------- CREATE ----------
if ($action == "create") {
    $name        = postValue("name");
    $bookId      = postValue("bookId");
    $description = postValue("description");
    $max         = postValue("max");
    $startDate   = postValue("startDate");

    $errors = array();

    // \p{L} = any letter (also Arabic), \p{N} = any number
    if (!preg_match("/^[\p{L}\p{N} '\-]{3,60}$/u", $name)) {
        $errors["name"] = "invalid_groupName";
    }
    if (!preg_match("/^[0-9]+$/", $bookId)) {
        $errors["bookId"] = "invalid_book";
    }
    if (!preg_match("/^[0-9]+$/", $max) || $max < 2 || $max > 100) {
        $errors["max"] = "invalid_max";
    }
    // the date must look like 2027-03-01 and must not be in the past
    $dateObject = DateTime::createFromFormat("Y-m-d", $startDate);
    if (!$dateObject || $dateObject->format("Y-m-d") != $startDate || $startDate < date("Y-m-d")) {
        $errors["startDate"] = "invalid_date";
    }
    if (mb_strlen($description) > 255) {
        $errors["description"] = "invalid_description";
    }
    if (count($errors) > 0) {
        sendJson(array("success" => false, "errors" => $errors), 400);
    }

    // the book must exist
    $check = $pdo->prepare("SELECT id FROM books WHERE id = ?");
    $check->execute(array($bookId));
    if (!$check->fetch()) {
        sendJson(array("success" => false, "errors" => array("bookId" => "invalid_book")), 400);
    }

    $insert = $pdo->prepare("INSERT INTO reading_groups (name, book_id, description, max_members, start_date, created_by) VALUES (?, ?, ?, ?, ?, ?)");
    $insert->execute(array($name, $bookId, $description, $max, $startDate, $userId));

    // the creator joins the new group automatically
    $newId = $pdo->lastInsertId();
    $join = $pdo->prepare("INSERT INTO group_members (group_id, user_id) VALUES (?, ?)");
    $join->execute(array($newId, $userId));

    sendJson(array("success" => true, "code" => "group_created"));
}

sendJson(array("success" => false, "code" => "bad_request"), 400);
?>
