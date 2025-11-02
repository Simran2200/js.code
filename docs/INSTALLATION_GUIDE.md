# Installation Guide - Student Attendance & Learning Tracker

## Overview
This guide provides step-by-step instructions for installing and deploying the Attendance and Learning Tracking System in rural schools.

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Installation Options](#installation-options)
3. [Server Setup](#server-setup)
4. [Client Setup](#client-setup)
5. [Database Configuration](#database-configuration)
6. [SMS Gateway Setup](#sms-gateway-setup)
7. [Deployment](#deployment)
8. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Minimum Requirements

**Server (Optional - for data sync)**
- CPU: 1 core
- RAM: 512 MB
- Storage: 10 GB
- OS: Linux (Ubuntu 20.04+), Windows Server, or any OS supporting Node.js
- Internet: Not required for offline mode, needed for sync

**Client Devices (Teachers)**
- Smartphone: Android 8+ or iOS 12+
- Tablet: Any modern tablet
- Computer: Windows 7+, macOS 10.12+, Linux
- Browser: Chrome 80+, Firefox 75+, Safari 13+, Edge 80+
- Storage: 100 MB free space
- Internet: Not required (offline-first)

### Recommended Setup for Rural Schools
- **1 Server** (can be a basic computer or Raspberry Pi)
- **1-5 Teacher Devices** (smartphones or tablets)
- **Local WiFi Network** (for syncing when available)
- **Optional**: Internet connection for cloud backup

---

## Installation Options

### Option 1: Fully Offline (No Server)
**Best for**: Single teacher, very remote areas
- Install app on teacher's device
- All data stored locally
- No internet needed
- Manual data export for backup

### Option 2: Local Server (Recommended)
**Best for**: Multiple teachers, school with basic infrastructure
- Server on local network
- Teachers sync via WiFi
- No internet dependency
- Centralized data management

### Option 3: Cloud-Based
**Best for**: Schools with reliable internet
- Server hosted online
- Access from anywhere
- Automatic backups
- Requires internet connection

---

## Server Setup

### Prerequisites
1. Install Node.js (v14 or higher)
   ```bash
   # Ubuntu/Debian
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Windows: Download from nodejs.org
   # macOS: brew install node
   ```

2. Install Git (optional, for updates)
   ```bash
   # Ubuntu/Debian
   sudo apt-get install git
   
   # Windows: Download from git-scm.com
   # macOS: brew install git
   ```

### Installation Steps

1. **Download the Application**
   ```bash
   # If using Git
   git clone <repository-url>
   cd rural-school-attendance-tracker
   
   # Or download and extract ZIP file
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   ```bash
   # Copy example environment file
   cp .env.example .env
   
   # Edit .env file with your settings
   nano .env  # or use any text editor
   ```

4. **Configure Settings**
   Edit `.env` file:
   ```env
   PORT=5000
   NODE_ENV=production
   
   # Database (use MongoDB or PostgreSQL)
   MONGODB_URI=mongodb://localhost:27017/attendance_tracker
   
   # JWT Secret (change this!)
   JWT_SECRET=your_secure_random_string_here
   
   # SMS Configuration (optional)
   TWILIO_ACCOUNT_SID=your_twilio_sid
   TWILIO_AUTH_TOKEN=your_twilio_token
   TWILIO_PHONE_NUMBER=+1234567890
   
   # Alert Thresholds
   ABSENCE_ALERT_THRESHOLD=3
   DROPOUT_RISK_THRESHOLD=5
   LOW_PERFORMANCE_THRESHOLD=40
   ```

5. **Start the Server**
   ```bash
   # Development mode
   npm start
   
   # Production mode (recommended)
   npm run start:prod
   ```

6. **Verify Installation**
   - Open browser and go to `http://localhost:5000/health`
   - Should see: `{"status":"ok","message":"Server is running"}`

### Running as a Service (Linux)

Create systemd service file:
```bash
sudo nano /etc/systemd/system/attendance-tracker.service
```

Add content:
```ini
[Unit]
Description=Attendance Tracker Server
After=network.target

[Service]
Type=simple
User=your_username
WorkingDirectory=/path/to/rural-school-attendance-tracker
ExecStart=/usr/bin/node server/index.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl enable attendance-tracker
sudo systemctl start attendance-tracker
sudo systemctl status attendance-tracker
```

---

## Client Setup

### Web Application (Recommended)

1. **Build the Client**
   ```bash
   cd client
   npm install
   npm run build
   ```

2. **Serve the Application**
   - Built files are in `client/build/`
   - Can be served by any web server (Apache, Nginx, etc.)
   - Or use Node.js to serve:
   ```bash
   npm install -g serve
   serve -s build -p 3000
   ```

3. **Access the Application**
   - Open browser: `http://localhost:3000`
   - Or use server IP: `http://192.168.1.100:3000`

### Mobile App (PWA)

1. **Install on Android/iOS**
   - Open the web app in Chrome (Android) or Safari (iOS)
   - Tap menu (⋮) → "Add to Home Screen"
   - App icon will appear on home screen
   - Works like a native app!

2. **Offline Capability**
   - PWA automatically caches data
   - Works without internet
   - Syncs when connection available

### Desktop Application (Optional)

Use Electron wrapper for desktop app:
```bash
npm install -g electron
# Package as desktop app (instructions in DEPLOYMENT.md)
```

---

## Database Configuration

### Option 1: MongoDB (Recommended for simplicity)

1. **Install MongoDB**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mongodb
   
   # Start MongoDB
   sudo systemctl start mongodb
   sudo systemctl enable mongodb
   ```

2. **Create Database**
   ```bash
   mongo
   > use attendance_tracker
   > db.createUser({
       user: "attendance_admin",
       pwd: "secure_password",
       roles: ["readWrite"]
     })
   > exit
   ```

3. **Update .env**
   ```env
   MONGODB_URI=mongodb://attendance_admin:secure_password@localhost:27017/attendance_tracker
   ```

### Option 2: PostgreSQL

1. **Install PostgreSQL**
   ```bash
   sudo apt-get install postgresql postgresql-contrib
   ```

2. **Create Database**
   ```bash
   sudo -u postgres psql
   CREATE DATABASE attendance_tracker;
   CREATE USER attendance_admin WITH PASSWORD 'secure_password';
   GRANT ALL PRIVILEGES ON DATABASE attendance_tracker TO attendance_admin;
   \q
   ```

3. **Update .env**
   ```env
   DATABASE_URL=postgresql://attendance_admin:secure_password@localhost:5432/attendance_tracker
   ```

### Option 3: SQLite (For small deployments)

No installation needed! Just update .env:
```env
DATABASE_TYPE=sqlite
DATABASE_PATH=./data/attendance.db
```

---

## SMS Gateway Setup

### Option 1: Twilio (Cloud-based)

1. **Sign up at twilio.com**
2. **Get credentials**:
   - Account SID
   - Auth Token
   - Phone Number

3. **Update .env**:
   ```env
   TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxx
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

### Option 2: Local SMS Gateway (Recommended for rural areas)

Use a GSM modem or old Android phone:

1. **Hardware Setup**:
   - USB GSM modem OR
   - Old Android phone with SIM card

2. **Software**:
   - Install Gammu (for GSM modem)
   - Or use SMS Gateway app on Android

3. **Configure**:
   ```env
   SMS_GATEWAY_URL=http://localhost:8080/send-sms
   SMS_GATEWAY_API_KEY=your_api_key
   ```

### Option 3: No SMS (Manual notifications)

Simply disable SMS in .env:
```env
SMS_ENABLED=false
```

Teachers will need to call parents manually.

---

## Deployment

### Local Network Deployment

1. **Setup WiFi Router**
   - Connect router to server
   - Configure DHCP
   - Note server IP address

2. **Configure Firewall**
   ```bash
   # Allow port 5000 (server) and 3000 (client)
   sudo ufw allow 5000
   sudo ufw allow 3000
   ```

3. **Access from Devices**
   - Connect devices to WiFi
   - Open browser: `http://SERVER_IP:3000`
   - Bookmark for easy access

### Internet Deployment (Optional)

1. **Choose Hosting Provider**
   - Heroku (free tier available)
   - DigitalOcean ($5/month)
   - AWS Free Tier
   - Local ISP hosting

2. **Deploy Server**
   ```bash
   # Example: Heroku
   heroku create attendance-tracker
   git push heroku main
   ```

3. **Deploy Client**
   - Use Netlify, Vercel, or GitHub Pages
   - Or serve from same server

4. **Configure Domain** (optional)
   - Register domain name
   - Point to server IP
   - Setup SSL certificate (Let's Encrypt)

---

## Initial Configuration

### Create Admin Account

1. **Start the server**
2. **Open the application**
3. **First login creates admin**:
   - Username: `admin`
   - Password: `admin123`
   - **CHANGE THIS IMMEDIATELY!**

### Add School Information

1. Login as admin
2. Go to Settings
3. Add:
   - School name
   - School ID
   - Classes/grades
   - Academic year

### Create Teacher Accounts

1. Go to User Management
2. Click "Add User"
3. Fill in:
   - Username
   - Password
   - Role: Teacher
   - Assigned classes

4. Share credentials with teachers

### Import Student Data (Optional)

1. Prepare CSV file with columns:
   - Name, Roll Number, Class, Parent Name, Parent Phone, Address

2. Go to Students → Import
3. Upload CSV file
4. Verify and confirm

---

## Backup & Maintenance

### Automated Backups

Create backup script:
```bash
#!/bin/bash
# backup.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/path/to/backups"

# Backup database
mongodump --out "$BACKUP_DIR/db_$DATE"

# Backup files
tar -czf "$BACKUP_DIR/files_$DATE.tar.gz" /path/to/app/data

# Keep only last 30 days
find $BACKUP_DIR -mtime +30 -delete

echo "Backup completed: $DATE"
```

Schedule with cron:
```bash
crontab -e
# Add line: Daily backup at 2 AM
0 2 * * * /path/to/backup.sh
```

### Updates

```bash
# Backup first!
./backup.sh

# Pull updates
git pull origin main

# Install new dependencies
npm install
cd client && npm install

# Rebuild client
npm run build

# Restart server
sudo systemctl restart attendance-tracker
```

---

## Troubleshooting

### Server Won't Start

**Check logs**:
```bash
# If using systemd
sudo journalctl -u attendance-tracker -f

# Or check application logs
tail -f logs/error.log
```

**Common issues**:
- Port already in use: Change PORT in .env
- Database connection failed: Check database is running
- Permission denied: Run with correct user permissions

### Can't Access from Devices

**Check network**:
```bash
# Find server IP
ip addr show  # Linux
ipconfig      # Windows

# Test connectivity
ping SERVER_IP
```

**Check firewall**:
```bash
sudo ufw status
sudo ufw allow 3000
sudo ufw allow 5000
```

### Offline Mode Not Working

**Check PWA installation**:
- Clear browser cache
- Reinstall PWA
- Check service worker in browser DevTools

**Check storage**:
- Ensure device has free space
- Check IndexedDB in browser DevTools

### Data Not Syncing

**Check connection**:
- Verify server is running
- Check network connectivity
- Look for sync errors in console

**Manual sync**:
- Click "Sync Data" button on Dashboard
- Check sync queue in IndexedDB

---

## Security Recommendations

1. **Change default passwords immediately**
2. **Use strong JWT secret** (random 32+ characters)
3. **Enable HTTPS** if accessible from internet
4. **Regular backups** (daily recommended)
5. **Update software** regularly
6. **Restrict server access** (firewall rules)
7. **Monitor logs** for suspicious activity

---

## Getting Help

### Documentation
- Teacher's Guide: `docs/TEACHER_GUIDE.md`
- Cost Analysis: `docs/COST_ANALYSIS.md`
- Scaling Roadmap: `docs/SCALING_ROADMAP.md`

### Support
- Check logs first
- Search documentation
- Contact technical support
- Community forum (if available)

---

## Quick Start Checklist

- [ ] Install Node.js
- [ ] Download application
- [ ] Install dependencies (`npm install`)
- [ ] Configure .env file
- [ ] Setup database
- [ ] Start server
- [ ] Build client
- [ ] Create admin account
- [ ] Add school information
- [ ] Create teacher accounts
- [ ] Add students
- [ ] Test on teacher devices
- [ ] Setup backups
- [ ] Train teachers

---

**Congratulations!** Your attendance tracking system is now ready to use. Refer to the Teacher's Guide for daily usage instructions.
