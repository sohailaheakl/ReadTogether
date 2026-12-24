<?php
// chat.php  -  community chat + private messages
//
//   Rooms:  general            everybody
//           book-<id>          one room for every book
//           dm-<A>-<B>         private chat between two users (A is the smaller id)
//
//   GET  chat.php?room=..                    -> the last 50 messages (first load)
//   GET  chat.php?room=..&live=1&after=..&wait=20  -> new messages (LONG POLLING, see below)
//   GET  chat.php?action=people              -> users, online dot, unread counters
//   POST chat.php (room, message)            -> send a message
//
// LONG POLLING = real-time without special servers:
//   the browser asks "any new message?" and the server WAITS (up to 20 seconds)
//   until a message arrives, then answers at once. The browser immediately asks again.
//   So a new message reaches the other user in about half a second.
require "db.php";

$pdo = connectOrStop();
$me = isset($_SESSION["userId"]) ? (int) $_SESSION["userId"] : 0;

// ---------- Is the user allowed to use this room? ----------
function roomAllowed($pdo, $room, $me) {
    if ($room == "general") {
        return true;
    }

    // a room of a book: the book must exist
    if (preg_match("/^book-([0-9]+)$/", $room, $match)) {
        $check = $pdo->prepare("SELECT id FROM books WHERE id = ?");
        $check->execute(array($match[1]));
        return $check->fetch() ? true : false;
    }

    // a private room: only its two users, and both must exist
    if (preg_match("/^dm-([0-9]+)-([0-9]+)$/", $room, $match)) {
        $a = (int) $match[1];
        $b = (int) $match[2];
        if ($a >= $b || $me == 0 || ($me != $a && $me != $b)) {
            return false;
        }
        $check = $pdo->prepare("SELECT COUNT(*) FROM users WHERE id IN (?, ?)");
        $check->execute(array($a, $b));
        return $check->fetchColumn() == 2;
    }
    return false;
}

// =====================================================
// GET
// =====================================================
if ($_SERVER["REQUEST_METHOD"] == "GET") {

    // ---------- the list of people ----------
    if (isset($_GET["action"]) && $_GET["action"] == "people") {
        if ($me == 0) {
            sendJson(array("success" => false, "needLogin" => true, "code" => "need_login"), 401);
        }
        session_write_close();
        touchUser($pdo, $me);

        // for every other user: online? how many unread private messages from him? last message id
        $sql = "SELECT u.id, u.username, u.avatar,
                       (u.last_seen IS NOT NULL AND u.last_seen > (NOW() - INTERVAL 45 SECOND)) AS online,
                       (SELECT COUNT(*) FROM chat_messages m
                          LEFT JOIN chat_reads r ON r.user_id = ? AND r.room = m.room
                          WHERE m.room = CONCAT('dm-', LEAST(u.id, ?), '-', GREATEST(u.id, ?))
                            AND m.user_id = u.id AND m.id > COALESCE(r.last_read_id, 0)) AS unread,
                       (SELECT MAX(m2.id) FROM chat_messages m2
                          WHERE m2.room = CONCAT('dm-', LEAST(u.id, ?), '-', GREATEST(u.id, ?))) AS last_id
                FROM users u
                WHERE u.id != ?
                ORDER BY online DESC, last_id DESC, u.username ASC
                LIMIT 200";
        $query = $pdo->prepare($sql);
        $query->execute(array($me, $me, $me, $me, $me, $me));
        $people = $query->fetchAll(PDO::FETCH_ASSOC);

        foreach ($people as $i => $person) {
            $people[$i]["id"]     = (int) $person["id"];
            $people[$i]["online"] = $person["online"] == 1;
            $people[$i]["unread"] = (int) $person["unread"];
        }
        sendJson(array("success" => true, "me" => $me, "people" => $people));
    }

    // ---------- the messages of a room ----------
    $room  = isset($_GET["room"]) ? $_GET["room"] : "general";
    $after = isset($_GET["after"]) ? (int) $_GET["after"] : 0;
    $live  = isset($_GET["live"]);                       // live = "only new messages, and you may wait"
    $wait  = isset($_GET["wait"]) ? min(20, max(0, (int) $_GET["wait"])) : 0;

    if (!roomAllowed($pdo, $room, $me)) {
        sendJson(array("success" => false, "code" => "bad_request"), 403);
    }

    // IMPORTANT: free the session file, otherwise this waiting request
    // would block every other request of the same user.
    session_write_close();
    set_time_limit(40);
    touchUser($pdo, $me);

    $rows = array();
    $deadline = time() + ($live ? $wait : 0);          // the first load never waits

    while (true) {
        if ($live) {
            // only the NEW messages
            $query = $pdo->prepare("SELECT m.id, m.message, m.created_at, m.user_id, u.username, u.avatar
                                    FROM chat_messages m JOIN users u ON u.id = m.user_id
                                    WHERE m.room = ? AND m.id > ? ORDER BY m.id ASC LIMIT 100");
            $query->execute(array($room, $after));
            $rows = $query->fetchAll(PDO::FETCH_ASSOC);
        } else {
            // first load: the last 50 messages
            $query = $pdo->prepare("SELECT m.id, m.message, m.created_at, m.user_id, u.username, u.avatar
                                    FROM chat_messages m JOIN users u ON u.id = m.user_id
                                    WHERE m.room = ? ORDER BY m.id DESC LIMIT 50");
            $query->execute(array($room));
            $rows = array_reverse($query->fetchAll(PDO::FETCH_ASSOC));
        }

        if (count($rows) > 0 || time() >= $deadline) {
            break;                                      // something to show, or time is over
        }
        usleep(400000);                                 // wait 0.4 second and look again
    }

    $messages = array();
    $lastId = 0;
    foreach ($rows as $row) {
        $lastId = (int) $row["id"];
        $messages[] = array(
            "id"       => $lastId,
            "username" => $row["username"],
            "avatar"   => $row["avatar"],
            "message"  => $row["message"],
            "time"     => $row["created_at"],
            "mine"     => ((int) $row["user_id"] == $me)
        );
    }

    // private room: remember that this user has read up to here (the unread counter)
    if ($me > 0 && $lastId > 0 && strpos($room, "dm-") === 0) {
        $mark = $pdo->prepare("INSERT INTO chat_reads (user_id, room, last_read_id) VALUES (?, ?, ?)
                               ON DUPLICATE KEY UPDATE last_read_id = GREATEST(last_read_id, VALUES(last_read_id))");
        $mark->execute(array($me, $room, $lastId));
    }

    sendJson(array("success" => true, "loggedIn" => $me > 0, "messages" => $messages));
}

// =====================================================
// POST: send a message
// =====================================================
requirePost();
$userId  = requireLogin();
$room    = postValue("room");
$message = postValue("message");

if (mb_strlen($message) < 1 || mb_strlen($message) > 500) {
    sendJson(array("success" => false, "code" => "bad_message"), 400);
}
if (!roomAllowed($pdo, $room, $userId)) {
    sendJson(array("success" => false, "code" => "bad_request"), 403);
}

// simple anti-spam: one message per second
$recent = $pdo->prepare("SELECT COUNT(*) FROM chat_messages WHERE user_id = ? AND created_at > (NOW() - INTERVAL 1 SECOND)");
$recent->execute(array($userId));
if ($recent->fetchColumn() > 0) {
    sendJson(array("success" => false, "code" => "too_fast"), 429);
}

$insert = $pdo->prepare("INSERT INTO chat_messages (room, user_id, message) VALUES (?, ?, ?)");
$insert->execute(array($room, $userId, $message));
touchUser($pdo, $userId);
sendJson(array("success" => true));
?>
