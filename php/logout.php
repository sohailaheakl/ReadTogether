<?php
// logout.php  -  ends the session and goes back to the home page
require "db.php";
session_destroy();
header("Location: ../index.html");
exit;
?>
