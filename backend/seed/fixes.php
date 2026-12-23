<?php
/**
 * แก้ข้อมูลเดิมบนเว็บจริงแบบครั้งเดียว (รันทุกครั้งที่ container เริ่ม แต่จะแก้เฉพาะเมื่อค่ายังเป็นค่าเก่า
 * จึงไม่ทับสิ่งที่แอดมินแก้เองใน WordPress ภายหลัง)
 * ใช้: wp eval-file /usr/src/bkf-seed/fixes.php --allow-root
 */
$bkf_fixes = [
    // 2026-12-23: มูลนิธิเทพกวนอู บ้านนาบอน อยู่ ต.ฉลอง อ.เมืองภูเก็ต ไม่ใช่นครศรีธรรมราช
    'guan-u-shrine-nabon' => ['from' => 'นครศรีธรรมราช', 'to' => 'ภูเก็ต',
        'text' => ['จังหวัดนครศรีธรรมราช' => 'ต.ฉลอง อ.เมืองภูเก็ต จังหวัดภูเก็ต']],
    'guan-u-foundation-land' => ['from' => 'นครศรีธรรมราช', 'to' => 'ภูเก็ต',
        'text' => ['จังหวัดนครศรีธรรมราช' => 'ต.ฉลอง อ.เมืองภูเก็ต จังหวัดภูเก็ต']],
];
foreach ($bkf_fixes as $slug => $fx) {
    $post = get_page_by_path($slug, OBJECT, 'bkf_project');
    if (!$post) continue;
    if (get_post_meta($post->ID, 'bkf_province', true) !== $fx['from']) continue;
    update_post_meta($post->ID, 'bkf_province', $fx['to']);
    $content = $post->post_content; $excerpt = $post->post_excerpt;
    foreach ($fx['text'] as $a => $b) {
        $content = str_replace($a, $b, $content);
        $excerpt = str_replace($a, $b, $excerpt);
    }
    if ($slug === 'guan-u-foundation-land' && strpos($excerpt, 'ภูเก็ต') === false) $excerpt .= ' ต.ฉลอง ภูเก็ต';
    wp_update_post(['ID' => $post->ID, 'post_content' => $content, 'post_excerpt' => $excerpt]);
    echo "bkf-fix: {$slug} → {$fx['to']}\n";
}
