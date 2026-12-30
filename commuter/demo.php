<?php
// Demo page: the normal commuter app plus simulated jeepneys. commuter.php stays unchanged.
ob_start();
require __DIR__ . '/commuter.php';
$html = ob_get_clean();
if (!isset($_GET['sim']) && getenv('SIM_MODE') !== '1') {
    $html = preg_replace('/<head>/', '<head><script src="sim.js"></script>', $html, 1);
}
echo $html;