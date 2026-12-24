<?php
// register.php  -  creates a new user (server-side validation)
require "db.php";
requirePost();

// 1) Read the values
$fullName = postValue("fullName");
$username = postValue("username");
$email    = postValue("email");
$password = isset($_POST["password"]) ? $_POST["password"] : "";
$genre    = postValue("genre");

// 2) Validate every field with the regular expressions.
//    The answer contains a CODE; the JavaScript translates it to Arabic / English.
$errors = array();
if (!preg_match($RULES["fullName"], $fullName)) { $errors["fullName"] = "invalid_fullName"; }
if (!preg_match($RULES["username"], $username)) { $errors["username"] = "invalid_username"; }
if (!preg_match($RULES["email"], $email))       { $errors["email"]    = "invalid_email"; }
if (!preg_match($RULES["password"], $password)) { $errors["password"] = "invalid_password"; }
if (!in_array($genre, $GENRES))                 { $errors["genre"]    = "invalid_genre"; }

if (count($errors) > 0) {
    sendJson(array("success" => false, "errors" => $errors), 400);
}

// 3) Connect and make sure the username / email are not used
$pdo = connectOrStop();
$check = $pdo->prepare("SELECT username, email FROM users WHERE username = ? OR email = ?");
$check->execute(array($username, $email));
foreach ($check->fetchAll(PDO::FETCH_ASSOC) as $existing) {
    if (strtolower($existing["username"]) == strtolower($username)) { $errors["username"] = "username_taken"; }
    if (strtolower($existing["email"]) == strtolower($email))       { $errors["email"]    = "email_taken"; }
}
if (count($errors) > 0) {
    sendJson(array("success" => false, "errors" => $errors), 409);
}

// 4) Save the user (the password is hashed, never stored as plain text)
$hash = password_hash($password, PASSWORD_DEFAULT);
$insert = $pdo->prepare("INSERT INTO users (full_name, username, email, password_hash, favorite_genre) VALUES (?, ?, ?, ?, ?)");
$insert->execute(array($fullName, $username, $email, $hash, $genre == "" ? null : $genre));

sendJson(array("success" => true, "code" => "registered"));
?>
