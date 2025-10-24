#!/bin/bash
# ----------------------------------------------------------
# EC2 User Data Script for Frontend Deployment
# ----------------------------------------------------------

# Update and install Apache
yum update -y
yum install -y httpd -y

# Enable and start Apache
systemctl enable httpd
systemctl start httpd

# Clean web root
rm -rf /var/www/html/*
mkdir -p /var/www/html

# ----------------------------------------------------------
# Write website files (Terraform injects actual content)
# ----------------------------------------------------------

# HTML
cat > /var/www/html/index.html <<'EOF'
${index_html}
EOF

# CSS Files
cat > /var/www/html/home-style.css <<'EOF'
${home_style}
EOF

cat > /var/www/html/chart-style.css <<'EOF'
${chart_style}
EOF

cat > /var/www/html/news-style.css <<'EOF'
${news_style}
EOF

cat > /var/www/html/newsletter.css <<'EOF'
${newsletter_style}
EOF

# JS Files
cat > /var/www/html/home-script.js <<'EOF'
${home_script}
EOF

cat > /var/www/html/chart-script.js <<'EOF'
${chart_script}
EOF

cat > /var/www/html/news-flash-script.js <<'EOF'
${news_flash_script}
EOF

cat > /var/www/html/newsletter.js <<'EOF'
${newsletter_script}
EOF

# ----------------------------------------------------------
# Set permissions and restart Apache
# ----------------------------------------------------------
chown -R apache:apache /var/www/html
chmod -R 755 /var/www/html
systemctl restart httpd

echo "✅ Frontend deployed successfully on $(date)" > /var/log/deploy.log
	
