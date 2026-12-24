<?php
// groups.php  -  returns all reading groups as XML
require "db.php";

$pdo = getConnection();
if ($pdo == null) {
    http_response_code(500);
    exit;
}

// For every group: book title, member count, and if the logged-in user already joined
$me = isset($_SESSION["userId"]) ? (int) $_SESSION["userId"] : 0;
$sql = "SELECT g.id, g.name, g.description, g.max_members, g.start_date, b.title AS book, b.isbn,
               (SELECT COUNT(*) FROM group_members m WHERE m.group_id = g.id) AS members,
               (SELECT COUNT(*) FROM group_members m WHERE m.group_id = g.id AND m.user_id = ?) AS joined
        FROM reading_groups g
        JOIN books b ON b.id = g.book_id
        ORDER BY g.start_date";
$query = $pdo->prepare($sql);
$query->execute(array($me));
$rows = $query->fetchAll(PDO::FETCH_ASSOC);

// Build the XML document
$xml = new DOMDocument("1.0", "UTF-8");
$xml->formatOutput = true;
$root = $xml->createElement("groups");
$xml->appendChild($root);

foreach ($rows as $row) {
    $group = $xml->createElement("group");
    $group->setAttribute("id", $row["id"]);
    $group->setAttribute("joined", $row["joined"] > 0 ? "1" : "0");

    // createTextNode escapes special characters automatically
    $fields = array(
        "name"        => $row["name"],
        "book"        => $row["book"],
        "isbn"        => $row["isbn"],
        "description" => $row["description"],
        "members"     => $row["members"],
        "max"         => $row["max_members"],
        "start"       => $row["start_date"]
    );
    foreach ($fields as $tag => $value) {
        $element = $xml->createElement($tag);
        $element->appendChild($xml->createTextNode($value));
        $group->appendChild($element);
    }
    $root->appendChild($group);
}

header("Content-Type: application/xml; charset=utf-8");
echo $xml->saveXML();
?>
