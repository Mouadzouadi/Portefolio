<?php
/**
 * Mise à jour du site depuis GitHub, sans console SSH.
 *
 *   GET   -> { version }                      version installée par cette page (aucun effet)
 *   POST  -> { ok, version, fichiers }        installe la dernière version de la branche en ligne
 *
 * Aucun mot de passe : la page n'accepte aucun paramètre et ne sait installer que la branche ci-dessous du dépôt public.
 * Un appel de plus, par n'importe qui, réinstalle la même version, donc ne fait rien.
 * Garde-fous : une mise à jour à la fois, 20 s entre deux, archive contrôlée avant toute écriture, sauvegarde hors du
 * dossier public, retour automatique à l'ancienne version si une copie échoue. api/config.php n'est jamais touché.
 * Mêmes exclusions que tools/deploy-infomaniak.sh, qui reste la solution de secours.
 */
declare(strict_types=1);

const DEPOT = 'Mouadzouadi/Portefolio';
const BRANCHE = 'feature/demos-whatsapp';
const EXCLUS = ['.git', '.claude', 'videos', 'pages', 'tools', 'README.md', '.gitignore', 'api/config.php'];
const SAUVEGARDES = 10;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function repondre(int $code, array $corps): void
{
    http_response_code($code);
    echo json_encode($corps, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function telecharger(string $url, ?string $vers = null): string
{
    $c = curl_init($url);
    $f = $vers === null ? null : fopen($vers, 'wb');
    curl_setopt_array($c, [CURLOPT_FAILONERROR => true, CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS, CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_TIMEOUT => 60, CURLOPT_USERAGENT => 'site-update'] + ($f ? [CURLOPT_FILE => $f] : [CURLOPT_RETURNTRANSFER => true]));
    $r = curl_exec($c);
    if ($f) {
        fclose($f);
    }
    if ($r === false) {
        throw new RuntimeException('GitHub ne répond pas');
    }
    return $f ? '' : (string) $r;
}

/** Fichiers ordinaires d'un dossier, chemins relatifs, sans les exclus ni les liens. */
function fichiers(string $racine, string $rel = ''): array
{
    $liste = [];
    foreach (scandir($racine . '/' . $rel) ?: [] as $n) {
        $chemin = $rel === '' ? $n : $rel . '/' . $n;
        if ($n === '.' || $n === '..' || in_array($chemin, EXCLUS, true) || is_link($racine . '/' . $chemin)) {
            continue;
        }
        if (is_dir($racine . '/' . $chemin)) {
            array_push($liste, ...fichiers($racine, $chemin));
        } else {
            $liste[] = $chemin;
        }
    }
    return $liste;
}

function vider(string $dossier): void
{
    if (!is_dir($dossier) || is_link($dossier)) {
        return;
    }
    foreach (array_diff(scandir($dossier) ?: [], ['.', '..']) as $n) {
        is_dir("$dossier/$n") && !is_link("$dossier/$n") ? vider("$dossier/$n") : unlink("$dossier/$n");
    }
    rmdir($dossier);
}

/** Copie à côté puis renomme : un visiteur ne reçoit jamais un fichier à moitié écrit. */
function poser(string $de, string $vers): void
{
    if (!is_dir(dirname($vers)) && !mkdir(dirname($vers), 0755, true)) {
        throw new RuntimeException('dossier non créé : ' . basename(dirname($vers)));
    }
    $tmp = $vers . '.maj-tmp';
    if (!@copy($de, $tmp) || !@rename($tmp, $vers)) {
        @unlink($tmp);
        throw new RuntimeException('écriture refusée : ' . basename($vers));
    }
    @chmod($vers, 0644);
}

$site = dirname(__DIR__);
// ~/sites/zmsolutions.fr -> ~ ; tout ce que cette page garde reste hors du dossier public.
$maison = dirname($site, 2);
$etat = $maison . '/zm-site-auto';
$note = $etat . '/version';

$methode = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($methode === 'GET') {
    repondre(200, ['version' => is_file($note) ? substr(trim((string) file_get_contents($note)), 0, 7) : null]);
}
if ($methode !== 'POST') {
    repondre(405, ['ok' => false, 'erreur' => 'POST attendu']);
}
if (basename(dirname($site)) !== 'sites' || (!is_dir($etat) && !@mkdir($etat, 0700))) {
    repondre(500, ['ok' => false, 'erreur' => 'le site ne peut pas écrire hors du dossier public']);
}
$verrou = fopen($etat . '/verrou', 'c');
if (!$verrou || !flock($verrou, LOCK_EX | LOCK_NB)) {
    repondre(409, ['ok' => false, 'erreur' => 'mise à jour déjà en cours']);
}
$essai = $etat . '/essai';
if (is_file($essai) && time() - (int) filemtime($essai) < 20) {
    repondre(429, ['ok' => false, 'erreur' => 'attendre 20 secondes']);
}
touch($essai);
ignore_user_abort(true);
@set_time_limit(180);

$travail = $etat . '/travail';
$faits = [];
$sauve = null;
try {
    // Dernier commit de la branche (protocole git : pas de quota, contrairement à l'API GitHub).
    $refs = telecharger('https://github.com/' . DEPOT . '.git/info/refs?service=git-upload-pack');
    if (!preg_match('~([0-9a-f]{40}) refs/heads/' . preg_quote(BRANCHE, '~') . '\n~', $refs, $m)) {
        throw new RuntimeException('branche introuvable');
    }
    $version = $m[1];
    if (is_file($note) && trim((string) file_get_contents($note)) === $version) {
        repondre(200, ['ok' => true, 'version' => substr($version, 0, 7), 'fichiers' => 0, 'info' => 'déjà à jour']);
    }

    vider($travail);
    mkdir($travail, 0700);
    telecharger('https://codeload.github.com/' . DEPOT . '/tar.gz/' . $version, $travail . '/site.tar.gz');
    (new PharData($travail . '/site.tar.gz'))->extractTo($travail . '/x');
    $source = (glob($travail . '/x/*', GLOB_ONLYDIR) ?: [''])[0];
    foreach (['index.html', '404.html', '.htaccess', 'api/.htaccess', 'styles/site.css', 'api/mise-a-jour.php'] as $n) {
        if ($source === '' || !is_file("$source/$n") || filesize("$source/$n") < 50) {
            throw new RuntimeException("archive incomplète : $n");
        }
    }
    if (!str_contains((string) file_get_contents("$source/index.html"), '</html>')) {
        throw new RuntimeException('archive incomplète : index.html coupé');
    }

    $changes = array_values(array_filter(fichiers($source), fn ($n) => !is_file("$site/$n") || md5_file("$site/$n") !== md5_file("$source/$n")));
    // Images, styles et scripts d'abord, pages ensuite : une page ne demande jamais un fichier pas encore arrivé.
    usort($changes, fn ($a, $b) => [str_ends_with($a, '.html'), $a] <=> [str_ends_with($b, '.html'), $b]);

    // Sauvegarde des fichiers remplacés, au même endroit que le script SSH.
    if ($changes) {
        $sauve = $maison . '/zm-site-backups/' . date('Ymd-His') . '-auto';
        if (!mkdir($sauve, 0700, true)) {
            throw new RuntimeException('sauvegarde impossible');
        }
        foreach ($changes as $n) {
            if (is_file("$site/$n")) {
                poser("$site/$n", "$sauve/$n");
            }
        }
    }
    foreach ($changes as $n) {
        $faits[] = $n;
        poser("$source/$n", "$site/$n");
    }
    file_put_contents($note, $version);
    foreach (array_slice(array_reverse(glob($maison . '/zm-site-backups/*-auto', GLOB_ONLYDIR) ?: []), SAUVEGARDES) as $vieux) {
        vider($vieux);
    }
    vider($travail);
    repondre(200, ['ok' => true, 'version' => substr($version, 0, 7), 'fichiers' => count($faits)]);
} catch (Throwable $e) {
    $retour = true;
    foreach ($faits as $n) {
        try {
            is_file("$sauve/$n") ? poser("$sauve/$n", "$site/$n") : @unlink("$site/$n");
        } catch (Throwable $x) {
            $retour = false;
        }
    }
    try {
        vider($travail);
    } catch (Throwable $x) {
    }
    error_log('mise-a-jour : ' . $e->getMessage());
    repondre(500, ['ok' => false, 'erreur' => $e instanceof RuntimeException ? $e->getMessage() : 'erreur interne', 'ancienne_version_intacte' => $retour]);
}
