<?php
// session.php  -  tells the JavaScript who is logged in
// The page calls it every 20 seconds, so it also keeps the "online" dot green
// and returns the number of unread private messages (shown on the menu).
require "db.php";

if (!isset($_SESSION["userId"])) {
    sendJson(array("loggedIn" => false));
}

$me = (int) $_SESSION["userId"];
session_write_close();

$pdo = getConnection();
if ($pdo != null) {
    touchUser($pdo, $me);

    $query = $pdo->prepare("SELECT id, full_name, username, avatar FROM users WHERE id = ?");
    $query->execute(array($me));
    $user = $query->fetch(PDO::FETCH_ASSOC);

    if ($user) {
        // unread private messages: rooms dm-<A>-<B> that contain me, written by the other user
        $count = $pdo->prepare("SELECT COUNT(*) FROM chat_messages m
                                LEFT JOIN chat_reads r ON r.user_id = ? AND r.room = m.room
                                WHERE (m.room LIKE CONCAT('dm-', ?, '-%') OR m.room LIKE CONCAT('dm-%-', ?))
                                  AND m.user_id != ? AND m.id > COALESCE(r.last_read_id, 0)");
        $count->execute(array($me, $me, $me, $me));

        sendJson(array("loggedIn" => true, "id" => (int) $user["id"], "fullName" => $user["full_name"],
                       "username" => $user["username"], "avatar" => $user["avatar"], "unread" => (int) $count->fetchColumn()));
    }
}
sendJson(array("loggedIn" => false));
?>
