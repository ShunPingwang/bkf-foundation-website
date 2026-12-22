<?php
/**
 * Plugin Name: BKF Headless (มูลนิธิบียอนด์กะตะกรุ๊ป)
 * Description: ทำให้ WordPress เป็น Headless CMS ของเว็บมูลนิธิ: ชนิดเนื้อหา (โครงการ, กิจกรรม Socialgiver, คณะกรรมการ), หน้าตั้งค่าเว็บ, REST API /wp-json/bkf/v1/*, ฟอร์มติดต่อ และสั่ง Next.js ล้าง cache เมื่อแก้เนื้อหา
 * Version: 1.0.0
 *
 * ตั้งค่าผ่าน environment variable หรือ wp-config.php:
 *   BKF_FRONTEND_URL      URL ของเว็บ Next.js เช่น https://www.example.org
 *   BKF_REVALIDATE_SECRET ต้องตรงกับ REVALIDATE_SECRET ฝั่ง Next.js
 *   BKF_CONTACT_SECRET    ต้องตรงกับ CONTACT_SECRET ฝั่ง Next.js
 *   BKF_CONTACT_EMAIL     อีเมลที่รับแจ้งเตือนฟอร์มติดต่อ (ไม่ตั้ง = admin email)
 */

if (!defined('ABSPATH')) exit;

function bkf_env(string $key, string $default = ''): string {
    if (defined($key)) return (string) constant($key);
    $v = getenv($key);
    return $v === false ? $default : (string) $v;
}

/* -------------------------------------------------------------------------
 * ค่าคงที่: สถานะ หมวด
 * ---------------------------------------------------------------------- */
const BKF_STATUSES = ['current' => 'กำลังดำเนินการ', 'past' => 'ที่ผ่านมา', 'planned' => 'ที่ตั้งใจทำ'];
const BKF_CATEGORIES = [
    'education'   => 'การศึกษา',
    'environment' => 'สิ่งแวดล้อม',
    'community'   => 'ชุมชนและการท่องเที่ยวยั่งยืน',
    'culture'     => 'ศาสนาและวัฒนธรรม',
    'health'      => 'สุขภาพ',
];

/* -------------------------------------------------------------------------
 * ชนิดเนื้อหา
 * ---------------------------------------------------------------------- */
add_action('init', function () {
    $common = ['public' => true, 'show_in_rest' => true, 'has_archive' => false, 'publicly_queryable' => false];
    register_post_type('bkf_project', $common + [
        'labels' => ['name' => 'โครงการ', 'singular_name' => 'โครงการ', 'add_new_item' => 'เพิ่มโครงการ', 'edit_item' => 'แก้ไขโครงการ'],
        'menu_icon' => 'dashicons-heart', 'menu_position' => 5,
        'supports' => ['title', 'editor', 'excerpt', 'thumbnail', 'revisions'],
        'rewrite' => ['slug' => 'projects'],
    ]);
    register_post_type('bkf_activity', $common + [
        'labels' => ['name' => 'กิจกรรม Socialgiver', 'singular_name' => 'กิจกรรม Socialgiver', 'add_new_item' => 'เพิ่มกิจกรรม'],
        'menu_icon' => 'dashicons-external', 'menu_position' => 6,
        'supports' => ['title', 'excerpt', 'thumbnail', 'page-attributes'],
    ]);
    register_post_type('bkf_board', $common + [
        'labels' => ['name' => 'คณะกรรมการ', 'singular_name' => 'กรรมการ', 'add_new_item' => 'เพิ่มกรรมการ'],
        'menu_icon' => 'dashicons-groups', 'menu_position' => 7,
        'supports' => ['title', 'thumbnail', 'page-attributes'],
    ]);
    // ข้อความจากฟอร์มติดต่อ (ไม่เผยแพร่)
    register_post_type('bkf_message', [
        'labels' => ['name' => 'ข้อความติดต่อ', 'singular_name' => 'ข้อความติดต่อ'],
        'public' => false, 'show_ui' => true, 'show_in_rest' => false, 'menu_icon' => 'dashicons-email', 'menu_position' => 8,
        'supports' => ['title', 'editor'], 'capabilities' => ['create_posts' => 'do_not_allow'], 'map_meta_cap' => true,
    ]);
});

/* -------------------------------------------------------------------------
 * ช่องข้อมูล (meta box)
 * ---------------------------------------------------------------------- */
function bkf_fields(string $type): array {
    switch ($type) {
        case 'bkf_project':
            return [
                'status'      => ['label' => 'สถานะ', 'type' => 'select', 'options' => BKF_STATUSES],
                'category'    => ['label' => 'หมวด', 'type' => 'select', 'options' => BKF_CATEGORIES],
                'date'        => ['label' => 'วันที่ (ใช้เรียงลำดับ)', 'type' => 'date'],
                'date_label'  => ['label' => 'วันที่ที่แสดง (ไม่บังคับ) เช่น 18–20 ก.ย. 2569', 'type' => 'text'],
                'recipient'   => ['label' => 'ผู้รับ / หน่วยงาน', 'type' => 'text'],
                'province'    => ['label' => 'จังหวัด', 'type' => 'text'],
                'amount'      => ['label' => 'ยอดเงินที่ส่งต่อ (บาท) เว้นว่างถ้าไม่ใช่เงิน', 'type' => 'number'],
                'amount_note' => ['label' => 'ข้อความแทนยอดเงิน เช่น บริจาคสิ่งของ / งบประมาณ 150,000 บาท', 'type' => 'text'],
                'outcome'     => ['label' => 'ผลลัพธ์ / ความคืบหน้า / สิ่งที่ต้องการ', 'type' => 'textarea'],
                'gallery'     => ['label' => 'รูปเพิ่มเติม (ID รูปใน Media คั่นด้วย ,)', 'type' => 'text'],
                'featured'    => ['label' => 'แสดงเป็นโครงการเด่น', 'type' => 'checkbox'],
            ];
        case 'bkf_activity':
            return [
                'url'      => ['label' => 'ลิงก์กิจกรรมบน Socialgiver', 'type' => 'url'],
                'category' => ['label' => 'หมวด (เช่น การศึกษา, สุขภาพ, ช่วยเหลือฉุกเฉิน)', 'type' => 'text'],
            ];
        case 'bkf_board':
            return [
                'position' => ['label' => 'ตำแหน่ง', 'type' => 'text'],
                'is_chair' => ['label' => 'เป็นประธานกรรมการ', 'type' => 'checkbox'],
            ];
        case 'post':
            return [
                'project_slug' => ['label' => 'slug ของโครงการที่เกี่ยวข้อง (ไม่บังคับ)', 'type' => 'text'],
            ];
    }
    return [];
}

add_action('add_meta_boxes', function () {
    foreach (['bkf_project', 'bkf_activity', 'bkf_board', 'post'] as $type) {
        add_meta_box('bkf_fields', 'ข้อมูลสำหรับเว็บมูลนิธิ', 'bkf_render_box', $type, 'normal', 'high');
    }
});

function bkf_render_box(WP_Post $post) {
    wp_nonce_field('bkf_save', 'bkf_nonce');
    echo '<table class="form-table" role="presentation">';
    foreach (bkf_fields($post->post_type) as $key => $f) {
        $v = get_post_meta($post->ID, "bkf_$key", true);
        $id = "bkf_$key";
        echo '<tr><th><label for="' . esc_attr($id) . '">' . esc_html($f['label']) . '</label></th><td>';
        switch ($f['type']) {
            case 'select':
                echo '<select id="' . esc_attr($id) . '" name="' . esc_attr($id) . '">';
                foreach ($f['options'] as $ov => $ol) echo '<option value="' . esc_attr($ov) . '"' . selected($v, $ov, false) . '>' . esc_html($ol) . '</option>';
                echo '</select>';
                break;
            case 'textarea':
                wp_editor((string) $v, $id, ['textarea_rows' => 6, 'media_buttons' => false, 'teeny' => true]);
                break;
            case 'checkbox':
                echo '<input type="checkbox" id="' . esc_attr($id) . '" name="' . esc_attr($id) . '" value="1"' . checked($v, '1', false) . '>';
                break;
            default:
                echo '<input class="regular-text" type="' . esc_attr($f['type']) . '" id="' . esc_attr($id) . '" name="' . esc_attr($id) . '" value="' . esc_attr((string) $v) . '">';
        }
        echo '</td></tr>';
    }
    echo '</table>';
}

add_action('save_post', function (int $post_id, WP_Post $post) {
    if (!isset($_POST['bkf_nonce']) || !wp_verify_nonce($_POST['bkf_nonce'], 'bkf_save')) return;
    if (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE) return;
    if (!current_user_can('edit_post', $post_id)) return;
    foreach (bkf_fields($post->post_type) as $key => $f) {
        $raw = $_POST["bkf_$key"] ?? '';
        $raw = is_string($raw) ? wp_unslash($raw) : '';
        $val = match ($f['type']) {
            'textarea' => wp_kses_post($raw),
            'url'      => esc_url_raw($raw),
            'number'   => $raw === '' ? '' : (string) floatval($raw),
            'checkbox' => $raw ? '1' : '',
            default    => sanitize_text_field($raw),
        };
        update_post_meta($post_id, "bkf_$key", $val);
    }
}, 10, 2);

/* -------------------------------------------------------------------------
 * หน้าตั้งค่าเว็บ (Settings → เว็บมูลนิธิ)
 * ---------------------------------------------------------------------- */
function bkf_settings_fields(): array {
    return [
        'Hero และแนะนำ' => [
            'heroTitle'     => ['ข้อความหลักบน Hero (เว้นวรรคเพื่อขึ้นบรรทัดใหม่)', 'text'],
            'heroSubtitle'  => ['ข้อความรองบน Hero', 'textarea_plain'],
            'heroImage'     => ['รูป Hero (ID รูปใน Media)', 'number'],
            'aboutIntro'    => ['คำแนะนำมูลนิธิ (สั้น)', 'textarea_plain'],
            'foundingStory' => ['เรื่องราวการก่อตั้ง', 'editor'],
            'goals'         => ['เป้าหมาย (ว่าง = ไม่แสดง)', 'editor'],
            'chairMessage'  => ['สารจากประธาน (ว่าง = ไม่แสดง)', 'editor'],
        ],
        'วัตถุประสงค์และพันธกิจ' => [
            'objectives' => ['วัตถุประสงค์ (1 บรรทัด = 1 ข้อ)', 'lines'],
            'missions'   => ['พันธกิจ (1 บรรทัด = ชื่อไทย|English|คำอธิบาย)', 'lines'],
            'hotels'     => ['โรงแรมที่ร่วมโครงการ 1 USD (1 บรรทัด = 1 โรงแรม)', 'lines'],
        ],
        'ข้อมูลทางการ' => [
            'reg_number'  => ['เลขทะเบียนมูลนิธิ', 'text'],
            'reg_date'    => ['วันที่จดทะเบียน', 'text'],
            'reg_tax_id'  => ['เลขผู้เสียภาษี', 'text'],
            'reg_fund'    => ['ทุนตั้งต้น', 'text'],
            'documents'   => ['เอกสารให้ดาวน์โหลด (1 บรรทัด = ชื่อเอกสาร|URL)', 'lines'],
        ],
        'ติดต่อ' => [
            'address' => ['ที่อยู่', 'textarea_plain'],
            'phone'   => ['โทรศัพท์', 'text'],
            'email'   => ['อีเมล', 'text'],
            'mapUrl'  => ['ลิงก์ Google Maps', 'text'],
            'social'  => ['โซเชียล (1 บรรทัด = ชื่อ|URL)', 'lines'],
        ],
    ];
}

add_action('admin_menu', function () {
    add_menu_page('เว็บมูลนิธิ', 'ตั้งค่าเว็บมูลนิธิ', 'manage_options', 'bkf-settings', 'bkf_settings_page', 'dashicons-admin-site-alt3', 4);
});

function bkf_settings_page() {
    $opt = get_option('bkf_settings', []);
    if (isset($_POST['bkf_settings_nonce']) && wp_verify_nonce($_POST['bkf_settings_nonce'], 'bkf_settings') && current_user_can('manage_options')) {
        foreach (bkf_settings_fields() as $fields) {
            foreach ($fields as $key => [$label, $type]) {
                $raw = wp_unslash($_POST[$key] ?? '');
                $opt[$key] = match ($type) {
                    'editor' => wp_kses_post($raw),
                    'textarea_plain', 'lines' => sanitize_textarea_field($raw),
                    'number' => $raw === '' ? '' : (string) absint($raw),
                    default => sanitize_text_field($raw),
                };
            }
        }
        update_option('bkf_settings', $opt);
        bkf_trigger_revalidate();
        echo '<div class="notice notice-success"><p>บันทึกแล้ว เว็บจะอัปเดตภายในไม่กี่วินาที</p></div>';
    }
    echo '<div class="wrap"><h1>ตั้งค่าเว็บมูลนิธิ</h1><p>ช่องที่เว้นว่างจะใช้ข้อความตั้งต้นของเว็บ</p><form method="post">';
    wp_nonce_field('bkf_settings', 'bkf_settings_nonce');
    foreach (bkf_settings_fields() as $group => $fields) {
        echo '<h2>' . esc_html($group) . '</h2><table class="form-table" role="presentation">';
        foreach ($fields as $key => [$label, $type]) {
            $v = (string) ($opt[$key] ?? '');
            echo '<tr><th><label for="' . esc_attr($key) . '">' . esc_html($label) . '</label></th><td>';
            if ($type === 'editor') wp_editor($v, $key, ['textarea_rows' => 8, 'media_buttons' => false]);
            elseif ($type === 'textarea_plain' || $type === 'lines') echo '<textarea class="large-text" rows="' . ($type === 'lines' ? 6 : 3) . '" id="' . esc_attr($key) . '" name="' . esc_attr($key) . '">' . esc_textarea($v) . '</textarea>';
            else echo '<input class="regular-text" type="' . ($type === 'number' ? 'number' : 'text') . '" id="' . esc_attr($key) . '" name="' . esc_attr($key) . '" value="' . esc_attr($v) . '">';
            echo '</td></tr>';
        }
        echo '</table>';
    }
    submit_button('บันทึก');
    echo '</form></div>';
}

/* -------------------------------------------------------------------------
 * REST API: /wp-json/bkf/v1/*
 * ---------------------------------------------------------------------- */
function bkf_img($id): ?array {
    $id = (int) $id;
    if (!$id) return null;
    $src = wp_get_attachment_image_src($id, 'large');
    if (!$src) return null;
    $alt = get_post_meta($id, '_wp_attachment_image_alt', true) ?: get_the_title($id);
    return ['src' => $src[0], 'alt' => (string) $alt, 'width' => (int) $src[1], 'height' => (int) $src[2]];
}

function bkf_lines(string $s): array {
    return array_values(array_filter(array_map('trim', preg_split('/\r\n|\n|\r/', $s))));
}

function bkf_meta(int $id, string $key): string {
    return (string) get_post_meta($id, "bkf_$key", true);
}

function bkf_content(WP_Post $p): string {
    return (string) apply_filters('the_content', $p->post_content);
}

add_action('rest_api_init', function () {
    $pub = ['methods' => 'GET', 'permission_callback' => '__return_true'];

    register_rest_route('bkf/v1', '/settings', $pub + ['callback' => function () {
        $o = get_option('bkf_settings', []);
        $g = fn($k) => (string) ($o[$k] ?? '');
        $pairs = fn($k) => array_map(function ($l) { [$a, $b] = array_pad(explode('|', $l, 2), 2, ''); return ['label' => trim($a), 'url' => trim($b)]; }, bkf_lines($g($k)));
        $out = [
            'heroTitle' => $g('heroTitle'),
            'heroSubtitle' => $g('heroSubtitle'),
            'aboutIntro' => $g('aboutIntro'),
            'foundingStory' => $g('foundingStory') ? wpautop($g('foundingStory')) : '',
            'goals' => $g('goals') ? wpautop($g('goals')) : '',
            'chairMessage' => $g('chairMessage') ? wpautop($g('chairMessage')) : '',
            'objectives' => bkf_lines($g('objectives')),
            'missions' => array_map(function ($l) { [$t, $e, $d] = array_pad(explode('|', $l, 3), 3, ''); return ['title' => trim($t), 'titleEn' => trim($e), 'description' => trim($d)]; }, bkf_lines($g('missions'))),
            'hotels' => bkf_lines($g('hotels')),
            'social' => $pairs('social'),
            'documents' => $pairs('documents'),
        ];
        if ($img = bkf_img($g('heroImage'))) $out['heroImage'] = $img;
        // ข้อมูลกลุ่ม: ส่งเฉพาะเมื่อกรอกครบ ไม่งั้นให้ frontend ใช้ค่าตั้งต้น
        if ($g('reg_number')) {
            $out['registration'] = ['number' => $g('reg_number'), 'date' => $g('reg_date'), 'registrar' => 'นายทะเบียนมูลนิธิจังหวัดภูเก็ต', 'taxId' => $g('reg_tax_id'), 'foundedMeeting' => '11 สิงหาคม 2567 ที่โรงแรมบียอนด์ กะตะ', 'initialFund' => $g('reg_fund')];
        }
        if ($g('address') && $g('phone')) {
            $out['contact'] = ['address' => $g('address'), 'phone' => $g('phone'), 'email' => $g('email'), 'mapUrl' => $g('mapUrl')];
        }
        return $out;
    }]);

    register_rest_route('bkf/v1', '/projects', $pub + ['callback' => function () {
        $posts = get_posts(['post_type' => 'bkf_project', 'post_status' => 'publish', 'numberposts' => -1]);
        return array_map(function (WP_Post $p) {
            $m = fn($k) => bkf_meta($p->ID, $k);
            $gallery = array_values(array_filter(array_map('bkf_img', array_filter(array_map('trim', explode(',', $m('gallery')))))));
            $item = [
                'slug' => $p->post_name,
                'title' => html_entity_decode(get_the_title($p), ENT_QUOTES),
                'status' => array_key_exists($m('status'), BKF_STATUSES) ? $m('status') : 'past',
                'category' => array_key_exists($m('category'), BKF_CATEGORIES) ? $m('category') : 'community',
                'date' => $m('date') ?: get_the_date('Y-m-d', $p),
                'recipient' => $m('recipient'),
                'province' => $m('province'),
                'amount' => $m('amount') === '' ? null : (float) $m('amount'),
                'summary' => wp_strip_all_tags(get_the_excerpt($p)),
                'body' => bkf_content($p),
                'gallery' => $gallery,
                'featured' => $m('featured') === '1',
            ];
            if ($m('date_label')) $item['dateLabel'] = $m('date_label');
            if ($m('amount_note')) $item['amountNote'] = $m('amount_note');
            if ($m('outcome')) $item['outcome'] = wpautop($m('outcome'));
            if ($img = bkf_img(get_post_thumbnail_id($p))) $item['image'] = $img;
            return $item;
        }, $posts);
    }]);

    register_rest_route('bkf/v1', '/news', $pub + ['callback' => function () {
        $posts = get_posts(['post_type' => 'post', 'post_status' => 'publish', 'numberposts' => 100]);
        return array_map(function (WP_Post $p) {
            $cats = get_the_category($p->ID);
            $item = [
                'slug' => $p->post_name,
                'title' => html_entity_decode(get_the_title($p), ENT_QUOTES),
                'date' => get_the_date('Y-m-d', $p),
                'type' => $cats ? $cats[0]->name : 'ข่าวมูลนิธิ',
                'excerpt' => wp_strip_all_tags(get_the_excerpt($p)),
                'body' => bkf_content($p),
            ];
            if ($s = bkf_meta($p->ID, 'project_slug')) $item['projectSlug'] = $s;
            if ($img = bkf_img(get_post_thumbnail_id($p))) $item['image'] = $img;
            return $item;
        }, $posts);
    }]);

    register_rest_route('bkf/v1', '/activities', $pub + ['callback' => function () {
        $posts = get_posts(['post_type' => 'bkf_activity', 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'menu_order', 'order' => 'ASC']);
        return array_map(function (WP_Post $p) {
            $item = [
                'id' => $p->post_name,
                'title' => html_entity_decode(get_the_title($p), ENT_QUOTES),
                'description' => wp_strip_all_tags(get_the_excerpt($p)),
                'url' => bkf_meta($p->ID, 'url') ?: 'https://www.socialgiver.com/en/give',
                'category' => bkf_meta($p->ID, 'category'),
            ];
            if ($img = bkf_img(get_post_thumbnail_id($p))) $item['image'] = $img;
            return $item;
        }, $posts);
    }]);

    register_rest_route('bkf/v1', '/board', $pub + ['callback' => function () {
        $posts = get_posts(['post_type' => 'bkf_board', 'post_status' => 'publish', 'numberposts' => -1, 'orderby' => 'menu_order', 'order' => 'ASC']);
        return array_map(function (WP_Post $p) {
            $item = [
                'name' => html_entity_decode(get_the_title($p), ENT_QUOTES),
                'position' => bkf_meta($p->ID, 'position'),
                'order' => (int) $p->menu_order,
                'isChair' => bkf_meta($p->ID, 'is_chair') === '1',
            ];
            if ($img = bkf_img(get_post_thumbnail_id($p))) $item['photo'] = $img;
            return $item;
        }, $posts);
    }]);

    register_rest_route('bkf/v1', '/contact', [
        'methods' => 'POST',
        'permission_callback' => function (WP_REST_Request $r) {
            $secret = bkf_env('BKF_CONTACT_SECRET');
            return $secret !== '' && hash_equals($secret, (string) $r->get_header('x-bkf-secret'));
        },
        'callback' => function (WP_REST_Request $r) {
            $f = fn($k) => sanitize_text_field((string) $r->get_param($k));
            $email = sanitize_email((string) $r->get_param('email'));
            $message = sanitize_textarea_field((string) $r->get_param('message'));
            if (!$f('name') || !is_email($email) || !$message) return new WP_Error('invalid', 'ข้อมูลไม่ครบ', ['status' => 400]);
            $topics = ['general' => 'สอบถามทั่วไป', 'partner' => 'อยากเป็นพาร์ทเนอร์', 'proposal' => 'เสนอโครงการ', 'volunteer' => 'อยากเป็นอาสาสมัคร'];
            $topic = $topics[$f('topic')] ?? $topics['general'];
            $body = "หัวข้อ: $topic\nชื่อ: {$f('name')}\nองค์กร: {$f('org')}\nอีเมล: $email\nโทร: {$f('phone')}\n\n$message";
            wp_insert_post(['post_type' => 'bkf_message', 'post_status' => 'private', 'post_title' => "[$topic] {$f('name')}", 'post_content' => $body]);
            $to = bkf_env('BKF_CONTACT_EMAIL', get_option('admin_email'));
            wp_mail($to, "[เว็บมูลนิธิ] $topic จาก {$f('name')}", $body, ["Reply-To: {$f('name')} <$email>"]);
            return ['ok' => true];
        },
    ]);
});

/* -------------------------------------------------------------------------
 * สั่ง Next.js ล้าง cache เมื่อแก้เนื้อหา
 * ---------------------------------------------------------------------- */
function bkf_trigger_revalidate() {
    $front = rtrim(bkf_env('BKF_FRONTEND_URL'), '/');
    $secret = bkf_env('BKF_REVALIDATE_SECRET');
    if (!$front || !$secret) return;
    wp_remote_post("$front/api/revalidate", ['blocking' => false, 'timeout' => 3, 'headers' => ['x-revalidate-secret' => $secret]]);
}

$bkf_on_change = function ($post_id) {
    $type = get_post_type($post_id);
    if (in_array($type, ['bkf_project', 'bkf_activity', 'bkf_board', 'post', 'attachment'], true) && !wp_is_post_revision($post_id)) {
        bkf_trigger_revalidate();
    }
};
add_action('save_post', $bkf_on_change, 99);
add_action('deleted_post', $bkf_on_change);
add_action('trashed_post', $bkf_on_change);

/* -------------------------------------------------------------------------
 * Headless: หน้าเว็บ WordPress ส่งต่อไปที่ frontend, ลิงก์ Preview/View ชี้ไป frontend
 * ---------------------------------------------------------------------- */
add_action('template_redirect', function () {
    if (is_admin() || wp_doing_ajax() || (defined('REST_REQUEST') && REST_REQUEST)) return;
    $front = rtrim(bkf_env('BKF_FRONTEND_URL'), '/');
    if ($front) { wp_redirect($front, 302); exit; }
});

add_filter('post_type_link', function ($link, $post) {
    $front = rtrim(bkf_env('BKF_FRONTEND_URL'), '/');
    if (!$front) return $link;
    return $post->post_type === 'bkf_project' ? "$front/projects/{$post->post_name}" : $link;
}, 10, 2);
add_filter('post_link', function ($link, $post) {
    $front = rtrim(bkf_env('BKF_FRONTEND_URL'), '/');
    return $front ? "$front/news/{$post->post_name}" : $link;
}, 10, 2);

// ซ่อนเมนูที่ไม่ใช้ในเว็บ headless
add_action('admin_menu', function () {
    remove_menu_page('edit-comments.php');
}, 99);
add_filter('comments_open', '__return_false');
