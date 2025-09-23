#!/bin/bash
# Update & install Apache
yum update -y
yum install -y httpd

# Start Apache
systemctl enable httpd
systemctl start httpd

# Serve frontend
rm -rf /var/www/html/*
mkdir -p /var/www/html

# Copy frontend files from Terraform
cat << 'EOF' > /var/www/html/index.html
${file("${path.module}/user_data/index.html")}
EOF

cat << 'EOF' > /var/www/html/style.css
${file("${path.module}/user_data/style.css")}
EOF

cat << 'EOF' > /var/www/html/script.js
${file("${path.module}/user_data/script.js")}
EOF

# Fix permissions
chmod -R 755 /var/www/html
chown -R apache:apache /var/www/html