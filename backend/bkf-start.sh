#!/bin/sh
# เริ่ม WordPress ของมูลนิธิ: อัปเดต plugin, ติดตั้งครั้งแรกอัตโนมัติ (ถ้าตั้ง BKF_ADMIN_PASSWORD), แล้วเปิด Apache
set -e
mkdir -p /var/www/html/wp-content/mu-plugins
cp -r /usr/src/wordpress/wp-content/mu-plugins/. /var/www/html/wp-content/mu-plugins/
chown -R www-data:www-data /var/www/html/wp-content/mu-plugins

WP="wp --allow-root --path=/var/www/html"
if [ -n "$BKF_ADMIN_PASSWORD" ] && ! $WP core is-installed 2>/dev/null; then
  URL="${BKF_SITE_URL:-https://$RAILWAY_PUBLIC_DOMAIN}"
  echo "bkf: รอฐานข้อมูล..."
  i=0; until $WP db check >/dev/null 2>&1 || [ $i -ge 30 ]; do i=$((i+1)); sleep 3; done
  echo "bkf: ติดตั้ง WordPress ที่ $URL"
  $WP core install --url="$URL" --title="มูลนิธิบียอนด์กะตะกรุ๊ป" \
    --admin_user="${BKF_ADMIN_USER:-bkfadmin}" --admin_password="$BKF_ADMIN_PASSWORD" \
    --admin_email="${BKF_ADMIN_EMAIL:-admin@example.com}" --skip-email
  $WP eval-file /usr/src/bkf-seed/seed.php || echo "bkf: นำเข้าข้อมูลไม่สำเร็จ"
  chown -R www-data:www-data /var/www/html/wp-content
fi
# แก้ข้อมูลเดิมแบบครั้งเดียว (ดู seed/fixes.php)
i=0; until $WP core is-installed >/dev/null 2>&1 || [ $i -ge 10 ]; do i=$((i+1)); sleep 3; done
if $WP core is-installed 2>/dev/null; then
  $WP eval-file /usr/src/bkf-seed/fixes.php || echo "bkf: แก้ข้อมูลไม่สำเร็จ"
fi
# บาง host (เช่น Railway) เปิด MPM มากกว่าหนึ่งตัว ทำให้ Apache ไม่ยอมเริ่ม ใช้ prefork ตัวเดียว
rm -f /etc/apache2/mods-enabled/mpm_event.* /etc/apache2/mods-enabled/mpm_worker.*
[ -e /etc/apache2/mods-enabled/mpm_prefork.load ] || a2enmod mpm_prefork >/dev/null
exec apache2-foreground "$@"
