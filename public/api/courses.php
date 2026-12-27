<?php
declare(strict_types=1);
/* Course finder API for the public site: search, course details and registration.
   The database, the registrations and the settings live in a folder named "course-finder-private" that sits
   ABOVE public_html. This repository is public: never commit that folder.
   Search rules mirror src/app/university-admission/courses/engine.js; scripts/check-course-api.mjs compares them. */

const GUEST_ROWS = 5;          // results a visitor gets before registering: 2 clear, 3 blurred (tease.js)
const PAGE = 30;               // results per request for members
const MAX_FROM = 90;           // members page through at most 120 results of one search
const GUEST_DAY = 90;          // different courses one connection can see in a day without registering
const MEMBER_DAY = 500;        // different courses one member can list in a day...
const MEMBER_MONTH = 2000;     // ...and in 30 days
const DETAIL_DAY = 120;        // full course records one member can open in a day
const DETAIL_MONTH = 600;
const HOUR_GUEST = 300;        // requests an hour, per connection
const HOUR_MEMBER = 900;       // requests an hour, per member
const CODE_MINUTES = 10;
const SESSION_DAYS = 90;
const DEP = 'Depends on the option';

date_default_timezone_set('Asia/Singapore');
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Robots-Tag: noindex, nofollow');
header('X-Content-Type-Options: nosniff');

function out(array $x, int $status = 200): never {
    http_response_code($status);
    echo json_encode($x, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}
function fail(string $code, int $status = 400): never { out(['error' => $code], $status); }
set_exception_handler(function (Throwable $e): void {
    error_log('course finder: ' . $e->getMessage() . ' at line ' . $e->getLine());
    http_response_code(500);
    echo '{"error":"server"}';
});

function home(): string {
    static $dir = null;
    if ($dir !== null) return $dir;
    for ($d = __DIR__; dirname($d) !== $d; $d = dirname($d)) {
        $x = dirname($d) . '/course-finder-private';
        if (!@is_dir($x)) continue;
        $x = (string) realpath($x);
        $web = realpath((string) ($_SERVER['DOCUMENT_ROOT'] ?? ''));
        // never run from a folder a browser could reach
        if (str_contains($x . '/', '/public_html/') || ($web && str_starts_with($x . '/', $web . '/'))) fail('setup', 500);
        return $dir = $x;
    }
    fail('setup', 500);
}
function cfg(string $k, string $default = ''): string {
    static $c = null;
    $c ??= is_file(home() . '/config.php') ? (array) require home() . '/config.php' : [];
    return (string) ($c[$k] ?? $default);
}
function db(string $file): PDO {
    static $open = [];
    if (isset($open[$file])) return $open[$file];
    $path = home() . "/$file.db";
    if ($file === 'courses' && !is_file($path)) fail('setup', 500);
    $p = new PDO("sqlite:$path", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    $p->exec('PRAGMA busy_timeout=4000');
    if ($file === 'members') {
        @chmod($path, 0600);
        $p->exec('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY, v TEXT);
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE, name TEXT, phone TEXT, interest TEXT, contact INTEGER, lang TEXT, created TEXT, last TEXT);
CREATE TABLE IF NOT EXISTS pending(rid TEXT PRIMARY KEY, email TEXT, data TEXT, code TEXT, tries INTEGER, exp INTEGER);
CREATE TABLE IF NOT EXISTS sess(tok TEXT PRIMARY KEY, uid INTEGER, exp INTEGER);
CREATE TABLE IF NOT EXISTS hits(k TEXT, w INTEGER, n INTEGER, PRIMARY KEY(k, w));
CREATE TABLE IF NOT EXISTS seen(k TEXT, day INTEGER, id TEXT, PRIMARY KEY(k, day, id)) WITHOUT ROWID;');
        // synced: 1 once this person's latest details are in the Google Sheet
        if (!in_array('synced', array_column($p->query('PRAGMA table_info(users)')->fetchAll(), 'name'), true)) $p->exec('ALTER TABLE users ADD COLUMN synced INTEGER NOT NULL DEFAULT 0');
    }
    return $open[$file] = $p;
}
function q(string $file, string $sql, array $a = []): PDOStatement { $s = db($file)->prepare($sql); $s->execute($a); return $s; }
function secret(): string {
    static $v = null;
    if ($v) return $v;
    q('members', 'INSERT OR IGNORE INTO kv VALUES("secret", ?)', [bin2hex(random_bytes(32))]);
    return $v = (string) q('members', 'SELECT v FROM kv WHERE k="secret"')->fetchColumn();
}
function mac(string $s): string { return hash_hmac('sha256', $s, secret()); }
/* Only the hash of an address is stored. IPv6 homes own a whole /64, so count that as one connection. */
function client(): string {
    static $v = null;
    if ($v) return $v;
    $h = cfg('ip_header');
    $ip = trim(explode(',', (string) ($h !== '' ? ($_SERVER[$h] ?? '') : ''))[0]) ?: (string) ($_SERVER['REMOTE_ADDR'] ?? '');
    $b = @inet_pton($ip);
    if ($b !== false && strlen($b) === 16) $ip = bin2hex(substr($b, 0, 8));
    return $v = 'ip:' . substr(mac($ip), 0, 24);
}
function hit(string $k, int $secs, int $max): void {
    $w = intdiv(time(), $secs);
    $n = q('members', 'INSERT INTO hits VALUES(?, ?, 1) ON CONFLICT(k, w) DO UPDATE SET n = n + 1 RETURNING n', ["$k/$secs", $w])->fetchColumn();
    if ((int) $n > $max) fail('slow', 429);
}
/* Counts different courses, so refreshing or going back costs nothing. */
function quota(string $k, array $ids, int $day, int $month): void {
    if (!$ids) return;
    $today = intdiv(time() + 28800, 86400);
    $p = db('members');
    $p->exec('BEGIN IMMEDIATE');
    $add = $p->prepare('INSERT OR IGNORE INTO seen VALUES(?, ?, ?)');
    foreach ($ids as $id) $add->execute([$k, $today, (string) $id]);
    $d = (int) q('members', 'SELECT COUNT(*) FROM seen WHERE k=? AND day=?', [$k, $today])->fetchColumn();
    $m = $month ? (int) q('members', 'SELECT COUNT(DISTINCT id) FROM seen WHERE k=? AND day>?', [$k, $today - 30])->fetchColumn() : 0;
    if ($d > $day || ($month && $m > $month)) { $p->exec('ROLLBACK'); fail('limit', 429); }
    $p->exec('COMMIT');
}
function tidy(): void {
    if (random_int(1, 200) > 1) return;
    q('members', 'DELETE FROM hits WHERE w < ? AND k NOT LIKE "%/86400"', [intdiv(time(), 3600) - 48]);
    q('members', 'DELETE FROM hits WHERE w < ? AND k LIKE "%/86400"', [intdiv(time(), 86400) - 2]);
    q('members', 'DELETE FROM seen WHERE day < ?', [intdiv(time(), 86400) - 31]);
    q('members', 'DELETE FROM pending WHERE exp < ?', [time()]);
    q('members', 'DELETE FROM sess WHERE exp < ?', [time()]);
}

/* ---------- members ---------- */
function me(): ?array {
    static $u = false;
    if ($u !== false) return $u;
    $t = (string) ($_COOKIE['cf_member'] ?? '');
    if (!preg_match('/^[a-f0-9]{64}$/', $t)) return $u = null;
    $r = q('members', 'SELECT users.* FROM sess JOIN users ON users.id=sess.uid WHERE tok=? AND exp>?', [mac($t), time()])->fetch();
    return $u = $r ?: null;
}
function cookie(string $v, int $exp): void {
    setcookie('cf_member', $v, ['expires' => $exp, 'path' => '/', 'secure' => ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https', 'httponly' => true, 'samesite' => 'Lax']);
}
function member(): array { return me() ?? fail('register', 401); }
function str(array $in, string $k, int $max): string {
    $v = $in[$k] ?? '';
    return is_string($v) ? trim(mb_substr((string) preg_replace('/[\x00-\x1f\x7f]+/u', ' ', $v), 0, $max)) : '';
}
function send(string $to, string $subject, string $body): bool {
    // tests write mail to a file; a real site sends it
    if (cfg('mail_file') !== '') return file_put_contents(home() . '/' . basename(cfg('mail_file')), json_encode([$to, $subject, $body], JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND) !== false;
    $from = cfg('mail_from');
    if ($from === '') fail('setup', 500);
    return mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, "From: EduStar <$from>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit", "-f$from");
}
function register(array $in, bool $new): never {
    if (str($in, 'website', 50) !== '') out(['rid' => bin2hex(random_bytes(16))]); // hidden field: only a bot fills it in
    $email = mb_strtolower(str($in, 'email', 200));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('email');
    $d = ['name' => str($in, 'name', 100), 'phone' => str($in, 'phone', 30), 'interest' => str($in, 'interest', 500), 'contact' => ($in['contact'] ?? false) === true ? 1 : 0, 'lang' => ($in['lang'] ?? '') === 'zh' ? 'zh' : 'en'];
    if ($new) {
        if (mb_strlen($d['name']) < 2) fail('name');
        if (!preg_match('/^\+?[0-9 ()\-]{6,25}$/', $d['phone']) || strlen((string) preg_replace('/\D/', '', $d['phone'])) < 6) fail('phone');
        if ($d['interest'] === '') fail('interest');
    }
    hit('code:' . client(), 3600, 12);
    hit('code:' . mac($email), 3600, 4);
    $rid = bin2hex(random_bytes(16));
    $known = q('members', 'SELECT 1 FROM users WHERE email=?', [$email])->fetchColumn();
    if (!$new && !$known) {
        // The page must not reveal who is registered, so only the owner of the address is told.
        $ok = $d['lang'] === 'zh'
            ? send($email, 'EduStar 课程搜索：此邮箱尚未注册', "有人用此邮箱登录 EduStar 课程搜索，但该邮箱尚未注册。\n\n如果是您本人，请返回课程搜索页面，选择“免费注册”。如果不是，请忽略此邮件。\n\nEduStar Academic Centre")
            : send($email, 'EduStar course finder: this email is not registered yet', "Someone tried to sign in to the EduStar course finder with this email, but it is not registered yet.\n\nIf that was you, go back to the course finder and choose Register. If not, ignore this email.\n\nEduStar Academic Centre");
        if (!$ok) fail('mail', 502);
        out(['rid' => $rid]);
    }
    $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    q('members', 'INSERT INTO pending VALUES(?, ?, ?, ?, 0, ?)', [mac($rid), $email, $new ? json_encode($d) : '', mac("$rid:$code"), time() + CODE_MINUTES * 60]);
    $ok = $d['lang'] === 'zh'
        ? send($email, "EduStar 课程搜索验证码：$code", "您的验证码是：$code\n\n验证码 " . CODE_MINUTES . " 分钟内有效。如果不是您本人操作，请忽略此邮件。\n\nEduStar Academic Centre")
        : send($email, "Your EduStar course finder code: $code", "Your code is $code\n\nIt works for " . CODE_MINUTES . " minutes. If you did not ask for it, ignore this email.\n\nEduStar Academic Centre");
    if (!$ok) fail('mail', 502);
    out(['rid' => $rid]);
}
/* Copies registrations to the private Google Sheet, after the visitor has had their answer.
   Anything that fails stays marked and is tried again the next time someone registers or signs in. */
function sync(): void {
    foreach (['fastcgi_finish_request', 'litespeed_finish_request'] as $f) if (function_exists($f)) { $f(); break; }
    try {
        $rows = q('members', 'SELECT id, created, name, email, phone, interest, contact, lang, last FROM users WHERE synced=0 ORDER BY id LIMIT 50')->fetchAll();
        if (!$rows) return;
        // a leading ' tells Google to keep the text exactly as typed; without it "+65" turns into "=+65"
        $text = fn(string $v): string => preg_match('/^[=+\-@\']/', $v) ? "'$v" : $v;
        $body = json_encode(['key' => cfg('sheet_key'), 'rows' => array_map(fn($r) => [$r['created'], $text($r['name']), $r['email'], $text($r['phone']), $text($r['interest']), $r['contact'] ? 'Yes' : 'No', $r['lang'] === 'zh' ? 'Chinese' : 'English', $r['last']], $rows)], JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        if (!(json_decode(post(cfg('sheet_url'), (string) $body), true)['ok'] ?? false)) throw new RuntimeException('the Sheet did not confirm');
        // only if the details have not changed in the meantime
        foreach ($rows as $r) q('members', 'UPDATE users SET synced=1 WHERE id=? AND name=? AND phone=? AND interest=? AND contact=?', [$r['id'], $r['name'], $r['phone'], $r['interest'], $r['contact']]);
    } catch (Throwable $e) {
        error_log('course finder: Google Sheet sync failed: ' . $e->getMessage());
    }
}
/* Google answers a post with a redirect to the reply, which has to be read with a plain request. */
function post(string $url, string $body): string {
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, [CURLOPT_POSTFIELDS => $body, CURLOPT_HTTPHEADER => ['Content-Type: application/json'], CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 4, CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 15]);
        $r = curl_exec($c);
        if ($r === false) throw new RuntimeException(curl_error($c));
        return (string) $r;
    }
    $r = (string) @file_get_contents($url, false, stream_context_create(['http' => ['method' => 'POST', 'header' => 'Content-Type: application/json', 'content' => $body, 'timeout' => 15, 'follow_location' => 0]]));
    foreach ($http_response_header ?? [] as $h) if (preg_match('/^location:\s*(\S+)/i', $h, $m)) return (string) @file_get_contents($m[1], false, stream_context_create(['http' => ['timeout' => 15]]));
    return $r;
}
function verify(array $in): never {
    $rid = str($in, 'rid', 40);
    $code = (string) preg_replace('/\D/', '', str($in, 'code', 12));
    hit('try:' . client(), 3600, 40);
    $p = q('members', 'UPDATE pending SET tries = tries + 1 WHERE rid=? AND exp>? AND tries<5 RETURNING *', [mac($rid), time()])->fetch();
    if (!$p || !hash_equals($p['code'], mac("$rid:$code"))) fail('code');
    q('members', 'DELETE FROM pending WHERE rid=?', [$p['rid']]);
    $now = date('Y-m-d H:i');
    if ($p['data'] !== '') {
        $d = json_decode($p['data'], true);
        $first = !q('members', 'SELECT 1 FROM users WHERE email=?', [$p['email']])->fetchColumn();
        q('members', 'INSERT INTO users(email, name, phone, interest, contact, lang, created, last) VALUES(?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(email) DO UPDATE SET name=excluded.name, phone=excluded.phone, interest=excluded.interest, contact=excluded.contact, lang=excluded.lang, last=excluded.last, synced=0', [$p['email'], $d['name'], $d['phone'], $d['interest'], $d['contact'], $d['lang'], $now, $now]);
        if ($first && cfg('lead_email') !== '') send(cfg('lead_email'), 'New course finder registration', "Name: {$d['name']}\nEmail: {$p['email']}\nPhone: {$d['phone']}\nInterest: {$d['interest']}\nAgreed to be contacted: " . ($d['contact'] ? 'yes' : 'NO, do not send marketing') . "\nLanguage: {$d['lang']}\nTime: $now");
    }
    $u = q('members', 'SELECT * FROM users WHERE email=?', [$p['email']])->fetch();
    if (!$u) fail('code');
    q('members', 'UPDATE users SET last=? WHERE id=?', [$now, $u['id']]);
    $t = bin2hex(random_bytes(32));
    $exp = time() + SESSION_DAYS * 86400;
    q('members', 'INSERT INTO sess VALUES(?, ?, ?)', [mac($t), $u['id'], $exp]);
    cookie($t, $exp);
    if (cfg('sheet_url') !== '') register_shutdown_function('sync');
    out(['member' => ['name' => $u['name'], 'email' => $u['email']]]);
}

/* ---------- search: Singapore, Hong Kong, UK and Australia ---------- */
function nz(string $s): string { return ' ' . trim((string) preg_replace('/[^\p{L}\p{N}+.]+/u', ' ', str_replace('&', ' and ', mb_strtolower($s)))) . ' '; }
function every(array $a, callable $f): bool { foreach ($a as $x) if (!$f($x)) return false; return true; }
function some(array $a, callable $f): bool { foreach ($a as $x) if ($f($x)) return true; return false; }
function rk(array $c, array $w, array $un): float {
    if (!$w) return 0;
    $at = fn(string $h, string $x): bool => str_contains($h, isset($un[$x]) ? " $x " : (ord($x[0]) < 128 ? " $x" : $x));
    if (count($w) === 1 && ($c['cd'] === $w[0] || $c['cn'] === $w[0])) return 0;
    $t = $c['t']; $bare = $c['bare']; $sh = $c['sh'];
    $a = array_values(array_filter($w, fn($x) => $at($t, $x)));
    $b = array_values(array_filter($w, fn($x) => !$at($t, $x)));
    $rest = every($b, fn($x) => $at($sh, $x));
    foreach ([[$w, true], [$a, $rest]] as [$p, $use]) {
        if (!$p || !$use) continue;
        $s = ' ' . implode(' ', $p);
        foreach ([[' ', 0.0], ['s ', .2]] as [$e, $n]) if ($bare === $s . $e || $t === $s . $e) return $n;
        foreach ([[' ', 1.0], ['s ', 1.2]] as [$e, $n]) if (str_starts_with($bare, $s . $e) || str_starts_with($t, $s . $e)) return $n;
        if (str_contains($t, "$s ") || str_contains($t, "{$s}s ")) return 2;
        if (str_starts_with($bare, $s) || str_starts_with($t, $s)) return 2.2;
        if (str_contains($t, $s)) return 2.5;
    }
    if ($a && $rest) return 3;
    $u = $c['un']; $s2 = $c['s2']; $lo = $c['lo'];
    if (every($w, fn($x) => $at($t, $x) || $at($s2, $x) || $at($u, $x)) && some($w, fn($x) => $at($s2, $x))) return 4;
    if ($c['cn'] !== '' && every($w, fn($x) => str_contains($c['cn'], $x))) return 2;
    if (every($w, fn($x) => $at($t, $x) || $at($u, $x))) return 5;
    return every($w, fn($x) => $at($t, $x) || $at($s2, $x) || $at($u, $x) || $at($lo, $x)) ? 6 : 9;
}
function rankOf(array $c, array $w, array $un): float {
    if (!$w) return 0;
    if (!in_array('ai', $w, true)) return rk($c, $w, $un);
    $x = [];
    foreach ($w as $y) $y === 'ai' ? array_push($x, 'artificial', 'intelligence') : $x[] = $y;
    return min(rk($c, $w, $un), rk($c, $x, $un));
}
function has(array $o, array $p, string $qual, array $sets): bool {
    [$n, $l] = $o;
    $ok = fn(string $k): bool => isset($p[$k]) && ($l !== 'H' || $p[$k] === 'H');
    if ($n === 'Maths') return $ok('Maths') || $ok('Maths AA') || $ok('Maths AI') || $ok('Further Maths');
    if ($n === 'Further Maths' && $qual === 'ib') return ($p['Maths AA'] ?? '') === 'H' || ($p['Maths AI'] ?? '') === 'H';
    if ($n === 'Any humanities') return some($sets['HUM'], $ok);
    if ($n === 'Any science') return some($sets['SCI'], $ok) || $ok('Maths') || $ok('Maths AA') || $ok('Maths AI');
    return $ok($n);
}
function missing(array $r, array $p, string $qual, array $sets): bool {
    $known = fn(string $n): bool => str_starts_with($n, 'Any ') || $n === 'Maths' || in_array($n, $sets['SUB'][$qual], true) || ($n === 'Further Maths' && $qual === 'ib');
    $g = [];
    foreach ($r['g'] as [$need, $flag, $os]) {
        $h = [];
        foreach ($os as $o) if (has($o, $p, $qual, $sets)) $h[str_starts_with($o[0], 'Maths') ? 'Maths' : $o[0]] = 1;
        $g[] = count($h) >= $need ? 'y' : ($flag === 'j' || every($os, fn($o) => in_array($o[0], $sets['LANG'], true)) || some($os, fn($o) => !$known($o[0])) ? 'c' : 'n');
    }
    if (in_array('n', $g, true)) return true;
    $any = fn(int $i): bool => some($r['g'][$i][2], fn($o) => str_starts_with($o[0], 'Any '));
    $need = [];
    $open = false;
    foreach ($g as $i => $x) if ($x === 'y') { $open = $open || $any($i); for ($n = 0; $n < $r['g'][$i][0]; $n++) $need[] = $i; }
    if (!$open) return false;
    $P = [];
    foreach ($p as $k => $v) $P[] = [$k => $v];
    $go = function (int $n, array $used) use (&$go, $need, $P, $r, $qual, $sets): bool {
        if ($n === count($need)) return true;
        foreach ($P as $j => $o) if (!isset($used[$j]) && some($r['g'][$need[$n]][2], fn($x) => has($x, $o, $qual, $sets)) && $go($n + 1, $used + [$j => 1])) return true;
        return false;
    };
    return !$go(0, []);
}
function lite(array $c, string $qual): array {
    $o = [];
    foreach (['id', 'name', 'uni', 'us', 'loc', 'code', 'cn', 'url', 'lk', 'pts', 'ptx', 'iel', 'iv', 'qs', 'sr', 'hd', 'opt', 'kind', 'syn'] as $k) if (isset($c[$k])) $o[$k] = $c[$k];
    $o[$qual] = $c[$qual] ?? '';
    if (is_array($o[$qual]) && ($o[$qual]['s'] ?? '') === 'W') { $k = $qual === 'ib' ? 'ibt' : 'alt'; $o[$k] = $c[$k] ?? ''; }
    return $o;
}
function meta(string $k): array { return json_decode((string) q('courses', 'SELECT v FROM kv WHERE k=?', [$k])->fetchColumn(), true); }
function strings(mixed $v, int $n, int $len = 200): array { return is_array($v) ? array_slice(array_values(array_filter($v, fn($x) => is_string($x) && strlen($x) <= $len)), 0, $n) : []; }
function start(int $from): array {
    $u = me();
    $k = $u ? 'u:' . $u['id'] : client();
    hit($k, 3600, $u ? HOUR_MEMBER : HOUR_GUEST);
    return [$u, $k, $u ? max(0, min(MAX_FROM, $from)) : 0, $u ? PAGE : GUEST_ROWS];
}
function used(?array $u, string $k, array $ids): void { $u ? quota("$k:l", $ids, MEMBER_DAY, MEMBER_MONTH) : quota("$k:l", $ids, GUEST_DAY, 0); }

function search(array $in): never {
    [$u, $who, $from, $size] = start((int) ($in['from'] ?? 0));
    $qual = in_array($in['qual'] ?? '', ['ib', 'al', 'sg', 'dse', 'sat'], true) ? $in['qual'] : 'ib';
    $sort = is_string($in['sort'] ?? null) ? $in['sort'] : 'qs';
    $w = array_slice(array_values(array_filter(explode(' ', nz(str($in, 'q', 100))), fn($x) => $x !== '')), 0, 12);
    $unis = array_flip(strings($in['unis'] ?? null, 80, 80));
    $field = str($in, 'field', 80);
    $only = isset($in['only']) && is_array($in['only']) ? array_flip(strings($in['only'], 300)) : null;
    if ($only !== null && !$u) fail('register', 401);
    $sets = meta('sets');
    $un = array_flip($sets['UN']);
    $p = [];
    if ($qual === 'ib' || $qual === 'al') foreach ((array) ($in['picks'] ?? []) as $k => $v) if (in_array($k, $sets['SUB'][$qual], true) && in_array($v, ['S', 'H', 'A'], true)) $p[$k] = $v;
    $rule = $p && ($in['miss'] ?? false) !== true ? ($qual === 'ib' ? 'ibr' : 'alr') : '';
    $checked = [];
    $ok = function (array $c, float $r) use ($only, $unis, $field, $rule, $p, $qual, $sets, &$checked): bool {
        if ($r >= 9 || ($only !== null && !isset($only[$c['id']]) && !isset($only[$c['hd']])) || ($unis && !isset($unis[$c['us']])) || ($field !== '' && !str_contains($c['fields'], "|$field|"))) return false;
        if ($rule === '' || $c[$rule] === '') return true;
        return !($checked[$c[$rule]] ??= missing(json_decode($c[$rule], true), $p, $qual, $sets) ? 1 : 0);
    };
    $rows = $kids = [];
    // the database drops courses that lack a search word; the parent of a matching option stays
    $must = array_values(array_filter($w, fn($x) => $x !== 'ai'));
    $where = $must ? 'WHERE id IN (SELECT id FROM m UNION SELECT hd FROM m)' : '';
    $with = $must ? 'WITH m AS (SELECT id, hd FROM w WHERE ' . implode(' AND ', array_fill(0, count($must), 'instr(hay, ?) > 0')) . ')' : '';
    foreach (q('courses', "$with SELECT id, hd, syn, us, uo, no, qs, sr, pk, t, bare, s2, un, sh, lo, cd, cn, fields, ibr, alr FROM w $where ORDER BY pos", $must) as $c) $c['hd'] === '' ? $rows[] = $c : $kids[$c['hd']][] = $c;
    $cur = [];
    foreach ($rows as $h) {
        $own = rankOf($h, $w, $un);
        $sc = $own;
        $vis = [];
        foreach ($kids[$h['id']] ?? [] as $c) {
            $r = rankOf($c, $w, $un);
            if ($ok($c, $r)) { $vis[] = $c['id']; $sc = min($sc, $r < 5 ? max(3.5, $r) : $r); }
        }
        $self = !$h['syn'] && $ok($h, $own);
        if (!$self && !$vis) continue;
        $key = match ($sort) { 'qs' => $h['qs'], 'sr' => $h['sr'], 'pts' => $h['pk'] ?? 99, 'ptsd' => -($h['pk'] ?? -1), default => 0 };
        $g = $sc <= 2 ? 0 : ($sc < 3 ? 1 : $sc);
        $cur[] = ['o' => $sort === 'name' ? [$g, 0, 0, 0, 0, $h['no']] : [$g, $key, $h['qs'], $h['uo'], $sc, $h['no']], 'sc' => $sc, 'id' => $h['id'], 'vis' => $vis, 'self' => $self];
    }
    usort($cur, fn($a, $b) => $a['o'] <=> $b['o']);
    $cut = -1;
    foreach ($cur as $i => $x) if ($x['sc'] >= 5) { $cut = $i; break; }
    $page = array_slice($cur, $from, $size);
    used($u, $who, array_column($page, 'id'));
    $list = [];
    foreach ($page as $x) {
        $c = lite(json_decode((string) q('courses', 'SELECT j FROM w WHERE id=?', [$x['id']])->fetchColumn(), true), $qual);
        $c['self'] = $x['self'];
        $c['ko'] = (object) q('courses', 'SELECT kind, COUNT(*) FROM w WHERE hd=? GROUP BY kind', [$x['id']])->fetchAll(PDO::FETCH_KEY_PAIR);
        $c['vis'] = $u ? array_map(fn($i) => lite(json_decode((string) q('courses', 'SELECT j FROM w WHERE id=?', [$i])->fetchColumn(), true), $qual), $x['vis']) : [];
        $list[] = $c;
    }
    out(['n' => count($cur), 'cut' => $cut, 'rows' => $list, 'max' => $u ? MAX_FROM + PAGE : GUEST_ROWS]);
}
function get(array $in): never {
    $u = member();
    hit('u:' . $u['id'], 3600, HOUR_MEMBER);
    $qual = in_array($in['qual'] ?? '', ['ib', 'al', 'sg', 'dse', 'sat'], true) ? $in['qual'] : 'ib';
    $list = [];
    foreach (strings($in['ids'] ?? null, 40) as $id) {
        $r = q('courses', 'SELECT j, hd FROM w WHERE id=?', [$id])->fetch();
        if (!$r) continue;
        $c = json_decode($r['j'], true);
        $c['hn'] = $r['hd'] === '' ? '' : (json_decode((string) q('courses', 'SELECT j FROM w WHERE id=?', [$r['hd']])->fetchColumn(), true)['name'] ?? '');
        $c['kids'] = array_map(fn($j) => lite(json_decode($j, true), $qual), q('courses', 'SELECT j FROM w WHERE hd=? ORDER BY pos', [$id])->fetchAll(PDO::FETCH_COLUMN));
        $list[] = $c;
    }
    quota('u:' . $u['id'] . ':d', array_column($list, 'id'), DETAIL_DAY, DETAIL_MONTH);
    out(['rows' => $list]);
}

/* ---------- search: United States ---------- */
function usKind(string $c): string {
    return match (true) { str_starts_with($c, 'ED2') => 'ED2', str_starts_with($c, 'ED') => 'ED', (bool) preg_match('/^(REA|SCEA)/', $c) => 'REA', str_starts_with($c, 'EA') => 'EA', (bool) preg_match('/^(RD|UC)/', $c) => 'RD', stripos($c, 'roll') !== false => 'ROLL', default => 'OTHER' };
}
function usSearch(array $in): never {
    [$user, $who, $from, $size] = start((int) ($in['from'] ?? 0));
    $s = fn(string $k): string => str($in, $k, 100);
    $sets = meta('us');
    $today = date('Y-m-d');
    $view = ($in['view'] ?? '') === 'u' ? 'u' : 'c';
    $unis = array_flip(strings($in['unis'] ?? null, 120)); $states = array_flip(strings($in['states'] ?? null, 60, 2));
    $only = ($in['only'] ?? false) === true;
    if ($only && !$user) fail('register', 401);
    $saved = array_flip(strings($in['saved'] ?? null, 300, 500)); $savedU = array_flip(strings($in['savedU'] ?? null, 120));
    $w = [];
    foreach (explode(' ', trim(usNz($s('q')))) as $x) if ($x !== '') array_push($w, ...explode(' ', $sets['syn'][$x] ?? $x));
    $w = array_slice($w, 0, 14);
    $phrase = implode(' ', $w);
    $U = q('courses', 'SELECT * FROM usu ORDER BY i')->fetchAll();
    $ok = [];
    [$lo, $hi] = array_map('floatval', explode('-', $s('chance') . '-')) + [0, 0];
    foreach ($U as $u) {
        $rounds = json_decode($u['rounds'], true);
        $kinds = array_map(fn($r) => usKind($r[0]), $rounds);
        if ($s('round') !== '' && !in_array($s('round'), $kinds, true)) continue;
        if (($in['open'] ?? false) === true) {
            $ahead = fn($r) => $r[1] ? $r[2] === '2026-27' && $r[1] >= $today : false;
            $rd = $s('round');
            if ($rd !== '' ? !some($rounds, fn($r) => usKind($r[0]) === $rd && ($r[1] ? $ahead($r) : $rd === 'ROLL')) : !some($rounds, $ahead) && !in_array('ROLL', $kinds, true)) continue;
        }
        if ($unis && !isset($unis[$u['slug']])) continue;
        if ($s('chance') !== '' && ($u['ov'] === null || $u['ov'] < $lo || $u['ov'] >= $hi)) continue;
        if ($s('tests') !== '' && $u['tests'] !== $s('tests')) continue;
        $ok[$u['i']] = $u;
    }
    $hit = fn(string $h, string $x): bool => str_contains($h, " $x");
    $P = [];
    $entry = $s('entry'); $field = $s('field'); $sch = is_array($in['sch'] ?? null) ? array_map('intval', array_slice($in['sch'], 0, 2)) : null;
    $es = ['major', 'school', 'univ', 'later', 'special'];
    foreach (q('courses', 'SELECT i, ui, k, no, t, lo, e, f, s, a, rate FROM usp ORDER BY i') as $p) {
        $u = $ok[$p['ui']] ?? null;
        if (!$u || ($field !== '' && !str_contains($p['f'], "|$field|")) || ($entry !== '' && $es[$p['e']] !== $entry) || ($sch && ($p['ui'] !== $sch[0] || ($p['s'] !== $sch[1] && $p['a'] !== $sch[1])))) continue;
        $sc = 0.0;
        if ($w && trim($p['t']) !== $phrase) {
            $c = 0; $rest = [];
            foreach ($w as $x) {
                if ($hit($p['t'], $x)) { $c++; $rest[] = $x; }
                elseif ($hit($u['tx'], $x) || $u['st'] === $x) $sc += .1;
                elseif ($hit($p['lo'], $x)) $sc += 3;
                else continue 2;
            }
            $r = implode(' ', $rest);
            $sc += $c && trim($p['t']) === $r ? .2 : ($c ? (str_starts_with($p['t'], " $r") ? 1 : 2) : 4);
        }
        $P[] = ['i' => $p['i'], 'ui' => $p['ui'], 'k' => $p['k'], 'no' => $p['no'], 'rate' => $p['rate'], 'sc' => $sc];
    }
    $sort = $s('sort') ?: 'usn';
    $cu = fn(array $u): array => [match ($sort) { 'usn' => $u['usn'], 'qs' => $u['qs'] ?: 999, 'rate' => $u['ov'] ?? 999, 'rateh' => -($u['ov'] ?? -1), 'name' => $u['no'], default => 0 }, $u['usn'], $u['no']];
    /* universities with a match: for the map (any state) and for the Universities tab */
    $count = function (bool $map) use ($P, $ok, $states, $only, $savedU, $w, $hit, $field, $entry, $sch): array {
        $m = [];
        $use = fn(array $u): bool => ($map || !$states || isset($states[$u['state']])) && (!$only || isset($savedU[$u['slug']]));
        foreach ($P as $p) if ($use($ok[$p['ui']])) $m[$p['ui']] = ($m[$p['ui']] ?? 0) + 1;
        if ($field === '' && $entry === '' && !$sch) foreach ($ok as $i => $u) if (!$u['has'] && $use($u) && every($w, fn($x) => $hit($u['tx'], $x) || $u['st'] === $x)) $m[$i] = 0;
        return $m;
    };
    $rows = $cards = [];
    if ($view === 'u') {
        $m = $count(false);
        uksort($m, fn($a, $b) => $cu($ok[$a]) <=> $cu($ok[$b]));
        $n = count($m);
        foreach (array_slice($m, $from, $size, true) as $i => $c) { $rows[] = [$i, $c]; $cards[$i] = 1; }
        used($user, $who, array_map(fn($r) => 'usu' . $r[0], $rows));
    } else {
        $L = [];
        foreach ($P as $p) {
            $u = $ok[$p['ui']];
            if (($states && !isset($states[$u['state']])) || ($only && !isset($saved[$p['k']]))) continue;
            $key = match ($sort) { 'name' => $p['no'], 'rate' => $p['rate'] ?? 999, 'rateh' => -($p['rate'] ?? -1), default => 0 };
            $L[] = [[floor($p['sc']), $key, $p['sc'], ...$cu($u), $p['no']], $p['i']];
        }
        usort($L, fn($a, $b) => $a[0] <=> $b[0]);
        $n = count($L);
        $ids = array_column(array_slice($L, $from, $size), 1);
        used($user, $who, array_map(fn($i) => "usp$i", $ids));
        foreach ($ids as $i) { $r = json_decode((string) q('courses', 'SELECT card FROM usp WHERE i=?', [$i])->fetchColumn(), true); $rows[] = $r; $cards[$r['ui']] = 1; }
    }
    $us = [];
    foreach ($cards as $i => $_) $us[$i] = json_decode($U[$i]['card'], true);
    out(['n' => $n, 'rows' => $rows, 'us' => (object) $us, 'map' => array_keys($count(true)), 'max' => $user ? MAX_FROM + PAGE : GUEST_ROWS]);
}
function usNz(string $s): string {
    $s = mb_strtolower($s);
    $s = strtr($s, ['á' => 'a', 'à' => 'a', 'â' => 'a', 'ä' => 'a', 'ã' => 'a', 'å' => 'a', 'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e', 'í' => 'i', 'ì' => 'i', 'î' => 'i', 'ï' => 'i', 'ó' => 'o', 'ò' => 'o', 'ô' => 'o', 'ö' => 'o', 'õ' => 'o', 'ú' => 'u', 'ù' => 'u', 'û' => 'u', 'ü' => 'u', 'ñ' => 'n', 'ç' => 'c']);
    return ' ' . trim((string) preg_replace('/[^\p{L}\p{N}]+/u', ' ', str_replace('&', ' and ', $s))) . ' ';
}
/* full records: courses by number or saved key, universities by short name */
function usGet(array $in): never {
    $u = member();
    hit('u:' . $u['id'], 3600, HOUR_MEMBER);
    $ps = $us = $same = [];
    $add = function (int $i) use (&$us): void { $us[$i] ??= json_decode((string) q('courses', 'SELECT j FROM usu WHERE i=?', [$i])->fetchColumn(), true); };
    foreach (array_slice(is_array($in['p'] ?? null) ? array_values($in['p']) : [], 0, 40) as $x) {
        $r = is_int($x) ? q('courses', 'SELECT i, ui, t, j FROM usp WHERE i=?', [$x])->fetch() : (is_string($x) ? q('courses', 'SELECT i, ui, t, j FROM usp WHERE k=?', [$x])->fetch() : false);
        if (!$r) continue;
        $ps[] = json_decode($r['j'], true);
        $add($r['ui']);
        if (count($in['p']) === 1) foreach (q('courses', 'SELECT usp.card, usp.ui FROM usp JOIN usu ON usu.i=usp.ui WHERE usp.t=? AND usp.i<>? ORDER BY usu.usn, usp.i', [$r['t'], $r['i']]) as $o) {
            if ($o['ui'] === $r['ui']) $same[] = json_decode($o['card'], true);
            elseif (!isset($same['x' . $o['ui']]) && count($same) < 24) $same['x' . $o['ui']] = json_decode($o['card'], true);
        }
    }
    foreach (strings($in['u'] ?? null, 60) as $slug) { $i = q('courses', 'SELECT i FROM usu WHERE slug=?', [$slug])->fetchColumn(); if ($i !== false) $add((int) $i); }
    quota('u:' . $u['id'] . ':d', array_merge(array_map(fn($p) => 'usp' . $p['i'], $ps), array_map(fn($i) => "usu$i", array_keys($us))), DETAIL_DAY, DETAIL_MONTH);
    out(['p' => $ps, 'us' => (object) $us, 'same' => array_values($same)]);
}

/* ---------- requests ---------- */
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') fail('method', 405);
if (!str_starts_with(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json')) fail('type', 415);
if (!in_array($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin', ['same-origin', 'none'], true)) fail('origin', 403);
$raw = (string) file_get_contents('php://input', false, null, 0, 70000);
$in = json_decode($raw, true, 8);
if (!is_array($in)) fail('json');
tidy();
match ($in['a'] ?? '') {
    'search' => search($in),
    'get' => get($in),
    'us' => usSearch($in),
    'us-get' => usGet($in),
    'me' => out(['member' => ($u = me()) ? ['name' => $u['name'], 'email' => $u['email']] : null]),
    'register' => register($in, true),
    'signin' => register($in, false),
    'verify' => verify($in),
    'signout' => (function (): never {
        q('members', 'DELETE FROM sess WHERE tok=?', [mac((string) ($_COOKIE['cf_member'] ?? ''))]);
        cookie('', 1);
        out(['member' => null]);
    })(),
    default => fail('action'),
};
