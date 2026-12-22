# WordPress (Headless CMS) ของมูลนิธิบียอนด์กะตะกรุ๊ป
FROM wordpress:6-php8.3-apache

# WP-CLI สำหรับนำเข้าข้อมูลตั้งต้นและดูแลระบบ
RUN curl -sSLo /usr/local/bin/wp https://raw.githubusercontent.com/wp-cli/builds/gh-pages/phar/wp-cli.phar \
 && chmod +x /usr/local/bin/wp

# อัปโหลดไฟล์ได้ถึง 32MB
RUN { echo 'upload_max_filesize=32M'; echo 'post_max_size=32M'; echo 'memory_limit=256M'; } > /usr/local/etc/php/conf.d/uploads.ini

# plugin ของมูลนิธิ (โหลดอัตโนมัติเพราะอยู่ใน mu-plugins)
COPY wp-content/mu-plugins/ /usr/src/wordpress/wp-content/mu-plugins/
COPY seed/ /usr/src/bkf-seed/

# อัปเดต plugin ทุกครั้งที่ container เริ่ม (volume เก็บ WordPress ไว้ถาวร จึงต้อง copy ทับ)
# ชื่อสคริปต์ขึ้นต้นด้วย apache2 เพื่อให้ entrypoint ของ WordPress ติดตั้งไฟล์ให้ก่อน
RUN printf '#!/bin/sh\nset -e\nmkdir -p /var/www/html/wp-content/mu-plugins\ncp -r /usr/src/wordpress/wp-content/mu-plugins/. /var/www/html/wp-content/mu-plugins/\nchown -R www-data:www-data /var/www/html/wp-content/mu-plugins\nexec apache2-foreground "$@"\n' > /usr/local/bin/apache2-bkf \
 && chmod +x /usr/local/bin/apache2-bkf
CMD ["apache2-bkf"]
