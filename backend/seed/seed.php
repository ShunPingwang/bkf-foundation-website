<?php
/**
 * นำเข้าข้อมูลตั้งต้นของมูลนิธิเข้า WordPress (รันครั้งเดียวหลังติดตั้ง)
 *   wp eval-file /usr/src/bkf-seed/seed.php --allow-root
 * รันซ้ำได้: รายการที่มี slug เดิมจะถูกข้าม ไม่สร้างซ้ำ
 */
if (!defined('ABSPATH')) exit("รันผ่าน wp eval-file\n");

require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

if (!defined('BKF_SEED_DIR')) define('BKF_SEED_DIR', __DIR__);
$data = json_decode(file_get_contents(BKF_SEED_DIR . '/seed.json'), true);

function bkf_seed_image(string $src, string $alt): int {
    static $images = [];
    $file = basename($src);
    if (isset($images[$file])) return $images[$file];
    $existing = get_posts(['post_type' => 'attachment', 'meta_key' => '_bkf_seed_file', 'meta_value' => $file, 'numberposts' => 1, 'fields' => 'ids']);
    if ($existing) return $images[$file] = $existing[0];
    $tmp = wp_tempnam($file);
    copy(BKF_SEED_DIR . "/images/$file", $tmp);
    $id = media_handle_sideload(['name' => $file, 'tmp_name' => $tmp], 0, $alt);
    if (is_wp_error($id)) { WP_CLI::warning("รูป $file: " . $id->get_error_message()); return 0; }
    update_post_meta($id, '_wp_attachment_image_alt', $alt);
    update_post_meta($id, '_bkf_seed_file', $file);
    return $images[$file] = $id;
}

function bkf_seed_post(string $type, string $slug, array $args, array $meta = [], ?array $image = null): int {
    $found = get_page_by_path($slug, OBJECT, $type);
    if ($found) { WP_CLI::log("ข้าม $type/$slug (มีอยู่แล้ว)"); return $found->ID; }
    $id = wp_insert_post($args + ['post_type' => $type, 'post_name' => $slug, 'post_status' => 'publish'], true);
    if (is_wp_error($id)) { WP_CLI::warning($id->get_error_message()); return 0; }
    foreach ($meta as $k => $v) update_post_meta($id, "bkf_$k", $v);
    if ($image && ($img = bkf_seed_image($image['src'], $image['alt']))) set_post_thumbnail($id, $img);
    WP_CLI::log("สร้าง $type/$slug");
    return $id;
}

/* ลบเนื้อหาตัวอย่างของ WordPress */
foreach ([['hello-world', 'post'], ['sample-page', 'page']] as [$slug, $type]) {
    if ($p = get_page_by_path($slug, OBJECT, $type)) wp_delete_post($p->ID, true);
}

/* โครงการ */
foreach ($data['projects'] as $p) {
    $gallery = array_map(fn($g) => bkf_seed_image($g['src'], $g['alt']), $p['gallery'] ?? []);
    bkf_seed_post('bkf_project', $p['slug'], [
        'post_title' => $p['title'], 'post_content' => $p['body'], 'post_excerpt' => $p['summary'],
    ], [
        'status' => $p['status'], 'category' => $p['category'], 'date' => $p['date'],
        'date_label' => $p['dateLabel'] ?? '', 'recipient' => $p['recipient'], 'province' => $p['province'] ?? '',
        'amount' => $p['amount'] === null ? '' : (string) $p['amount'], 'amount_note' => $p['amountNote'] ?? '',
        'outcome' => $p['outcome'] ?? '', 'gallery' => implode(',', array_filter($gallery)), 'featured' => !empty($p['featured']) ? '1' : '',
    ], $p['image'] ?? null);
}

/* ข่าว */
foreach ($data['news'] as $n) {
    $cat = term_exists($n['type'], 'category') ?: wp_insert_term($n['type'], 'category');
    bkf_seed_post('post', $n['slug'], [
        'post_title' => $n['title'], 'post_content' => $n['body'], 'post_excerpt' => $n['excerpt'],
        'post_date' => $n['date'] . ' 09:00:00', 'post_category' => [(int) (is_array($cat) ? $cat['term_id'] : $cat)],
    ], ['project_slug' => $n['projectSlug'] ?? ''], $n['image'] ?? null);
}

/* กิจกรรม Socialgiver */
foreach ($data['activities'] as $i => $a) {
    bkf_seed_post('bkf_activity', $a['id'], ['post_title' => $a['title'], 'post_excerpt' => $a['description'], 'menu_order' => $i], ['url' => $a['url'], 'category' => $a['category']], $a['image'] ?? null);
}

/* คณะกรรมการ */
foreach ($data['board'] as $b) {
    bkf_seed_post('bkf_board', sanitize_title('board-' . $b['order']), ['post_title' => $b['name'], 'menu_order' => $b['order']], ['position' => $b['position'], 'is_chair' => !empty($b['isChair']) ? '1' : '']);
}

/* ตั้งค่าเว็บ (ไม่ทับค่าที่มีอยู่) */
$s = $data['settings'];
$opt = get_option('bkf_settings', []);
$defaults = [
    'heroTitle' => $s['heroTitle'], 'heroSubtitle' => $s['heroSubtitle'], 'aboutIntro' => $s['aboutIntro'],
    'foundingStory' => $s['foundingStory'], 'goals' => $s['goals'], 'chairMessage' => $s['chairMessage'],
    'objectives' => implode("\n", $s['objectives']),
    'missions' => implode("\n", array_map(fn($m) => "{$m['title']}|{$m['titleEn']}|{$m['description']}", $s['missions'])),
    'hotels' => implode("\n", $s['hotels']),
    'reg_number' => $s['registration']['number'], 'reg_date' => $s['registration']['date'],
    'reg_tax_id' => $s['registration']['taxId'], 'reg_fund' => $s['registration']['initialFund'],
    'address' => $s['contact']['address'], 'phone' => $s['contact']['phone'], 'email' => $s['contact']['email'], 'mapUrl' => $s['contact']['mapUrl'],
    'heroImage' => isset($s['heroImage']) ? (string) bkf_seed_image($s['heroImage']['src'], $s['heroImage']['alt']) : '',
];
update_option('bkf_settings', $opt + $defaults);

update_option('blogname', $s['nameTh']);
update_option('blogdescription', $s['nameEn']);
update_option('timezone_string', 'Asia/Bangkok');
update_option('WPLANG', 'th');
// pretty permalinks จำเป็นสำหรับ /wp-json/
update_option('permalink_structure', '/%postname%/');
flush_rewrite_rules(true);
WP_CLI::success('นำเข้าข้อมูลมูลนิธิเรียบร้อย');
