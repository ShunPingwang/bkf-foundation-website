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

# สคริปต์เริ่มระบบ: อัปเดต plugin ทุกครั้งที่ container เริ่ม และติดตั้งครั้งแรกอัตโนมัติ
# ชื่อขึ้นต้นด้วย apache2 เพื่อให้ entrypoint ของ WordPress ติดตั้งไฟล์และสร้าง wp-config ให้ก่อน
COPY bkf-start.sh /usr/local/bin/apache2-bkf
RUN chmod +x /usr/local/bin/apache2-bkf
CMD ["apache2-bkf"]
