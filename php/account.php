<?php
// account.php  -  the user's own profile
//   GET  account.php                  -> profile data
//   POST action=profile  (multipart)  -> update name, username, phone, genre, picture
//   POST action=password              -> change the password
require "db.php";

$userId = requireLogin();
$pdo = connectOrStop();

// ---------- GET ----------
if ($_SERVER["REQUEST_METHOD"] == "GET") {
    $query = $pdo->prepare("SELECT full_name, username, email, phone, avatar, favorite_genre, created_at,
                                   (SELECT COUNT(*) FROM group_members WHERE user_id = ?) AS groups_count,
                                   (SELECT COUNT(*) FROM swap_listings WHERE user_id = ?) AS swaps_count
                            FROM users WHERE id = ?");
    $query->execute(array($userId, $userId, $userId));
    sendJson(array("success" => true, "user" => $query->fetch(PDO::FETCH_ASSOC)));
}

requirePost();
$action = postValue("action");

// =====================================================
// Update the profile
// =====================================================
if ($action == "profile") {
    $fullName = postValue("fullName");
    $username = postValue("username");
    $phone    = postValue("phone");
    $genre    = postValue("genre");

    $errors = array();
    if (!preg_match($RULES["fullName"], $fullName)) { $errors["fullName"] = "invalid_fullName"; }
    if (!preg_match($RULES["username"], $username)) { $errors["username"] = "invalid_username"; }
    if ($phone != "" && !preg_match($RULES["phone"], $phone)) { $errors["phone"] = "invalid_phone"; }
    if (!in_array($genre, $GENRES)) { $errors["genre"] = "invalid_genre"; }

    // the username must not belong to somebody else
    if (!isset($errors["username"])) {
        $check = $pdo->prepare("SELECT id FROM users WHERE username = ? AND id != ?");
        $check->execute(array($username, $userId));
        if ($check->fetch()) { $errors["username"] = "username_taken"; }
    }

    // ----- profile picture (optional) -----
    $newAvatar = null;
    if (isset($_FILES["avatar"]) && $_FILES["avatar"]["error"] != UPLOAD_ERR_NO_FILE) {
        $file = $_FILES["avatar"];
        $allowed = array("image/jpeg" => "jpg", "image/png" => "png", "image/webp" => "webp");

        if ($file["error"] != UPLOAD_ERR_OK || $file["size"] > 2 * 1024 * 1024) {
            $errors["avatar"] = "avatar_too_big";                    // more than 2 MB
        } else {
            // check the REAL type of the file (not only its name)
            $finfo = new finfo(FILEINFO_MIME_TYPE);
            $type = $finfo->file($file["tmp_name"]);
            if (!isset($allowed[$type]) || @getimagesize($file["tmp_name"]) === false) {
                $errors["avatar"] = "avatar_type";
            } else {
                $newAvatar = "uploads/avatars/" . $userId . "_" . bin2hex(random_bytes(6)) . "." . $allowed[$type];
            }
        }
    }

    if (count($errors) > 0) {
        sendJson(array("success" => false, "errors" => $errors), 400);
    }

    // the old picture (to delete it when a new one is saved)
    $old = $pdo->prepare("SELECT avatar FROM users WHERE id = ?");
    $old->execute(array($userId));
    $oldAvatar = $old->fetchColumn();

    $avatarToSave = $oldAvatar;

    if ($newAvatar != null) {
        $folder = dirname(__DIR__) . "/uploads/avatars";
        if (!is_dir($folder)) {
            mkdir($folder, 0755, true);
        }
        if (!move_uploaded_file($_FILES["avatar"]["tmp_name"], dirname(__DIR__) . "/" . $newAvatar)) {
            sendJson(array("success" => false, "code" => "upload_failed"), 500);
        }
        $avatarToSave = $newAvatar;
    } elseif (postValue("removeAvatar") == "1") {
        $avatarToSave = null;
    }

    // delete the old file if the picture changed
    if ($oldAvatar && $oldAvatar != $avatarToSave && strpos($oldAvatar, "uploads/avatars/") === 0) {
        @unlink(dirname(__DIR__) . "/" . $oldAvatar);
    }

    $update = $pdo->prepare("UPDATE users SET full_name = ?, username = ?, phone = ?, favorite_genre = ?, avatar = ? WHERE id = ?");
    $update->execute(array($fullName, $username, $phone == "" ? null : $phone, $genre == "" ? null : $genre, $avatarToSave, $userId));
    $_SESSION["username"] = $username;

    sendJson(array("success" => true, "code" => "profile_saved", "avatar" => $avatarToSave));
}

// =====================================================
// Change the password
// =====================================================
if ($action == "password") {
    $current = isset($_POST["current"]) ? $_POST["current"] : "";
    $new     = isset($_POST["password"]) ? $_POST["password"] : "";

    $errors = array();
    if (!preg_match($RULES["password"], $new)) { $errors["password"] = "invalid_password"; }

    $query = $pdo->prepare("SELECT password_hash FROM users WHERE id = ?");
    $query->execute(array($userId));
    if (!password_verify($current, $query->fetchColumn())) {
        $errors["current"] = "wrong_current";
    }
    if (count($errors) > 0) {
        sendJson(array("success" => false, "errors" => $errors), 400);
    }

    $update = $pdo->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
    $update->execute(array(password_hash($new, PASSWORD_DEFAULT), $userId));
    sendJson(array("success" => true, "code" => "password_changed"));
}

sendJson(array("success" => false, "code" => "bad_request"), 400);
?>
