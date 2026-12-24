<?php
// login.php  -  checks username + password and starts the session
require "db.php";
requirePost();

$username = postValue("username");
$password = isset($_POST["password"]) ? $_POST["password"] : "";

if (!preg_match($RULES["username"], $username) || $password == "") {
    sendJson(array("success" => false, "code" => "wrong_login"), 401);
}

$pdo = connectOrStop();
$query = $pdo->prepare("SELECT id, username, password_hash FROM users WHERE username = ?");
$query->execute(array($username));
$user = $query->fetch(PDO::FETCH_ASSOC);

// password_verify compares the typed password with the stored hash
if ($user && password_verify($password, $user["password_hash"])) {
    session_regenerate_id(true);
    $_SESSION["userId"]   = $user["id"];
    $_SESSION["username"] = $user["username"];
    sendJson(array("success" => true, "code" => "login_ok"));
}

// Same answer for "no such user" and "wrong password" (more secure)
sendJson(array("success" => false, "code" => "wrong_login"), 401);
?>
