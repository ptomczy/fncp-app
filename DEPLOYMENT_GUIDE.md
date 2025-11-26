# FNCP Deployment Guide

## Overview
This guide covers deploying FNCP to Render.com (backend + frontend) and publishing the mobile app to Google Play Store.

---

## Part 1: Deploy Backend to Render.com

### Step 1: Prepare Git Repository
```bash
cd /home/pawel/fncp
git init
git add .
git commit -m "Initial commit - Production ready"
```

### Step 2: Push to GitHub
1. Create a new repository on GitHub: https://github.com/new
   - Name: `fncp-app`
   - Keep it private or public (your choice)
   - Don't initialize with README (we already have files)

2. Push your code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/fncp-app.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy Backend on Render.com

1. Go to https://render.com and sign up/login (use GitHub account for easy connection)

2. Click **"New +"** → **"Web Service"**

3. Connect your GitHub repository (`fncp-app`)

4. Configure the backend service:
   - **Name**: `fncp-backend`
   - **Region**: Choose closest to your users (e.g., Frankfurt for Europe)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. **Environment Variables** (click "Advanced"):
   ```
   NODE_ENV=production
   PORT=3000
   JWT_SECRET=<auto-generate or create strong random string>
   JWT_EXPIRES_IN=7d
   ```
   **IMPORTANT**: For `JWT_SECRET`, click "Generate" to create a secure random value.

6. Click **"Create Web Service"**

7. Wait 5-10 minutes for deployment. You'll get a URL like:
   ```
   https://fncp-backend.onrender.com
   ```

8. Test your backend:
   ```bash
   curl https://fncp-backend.onrender.com/health
   ```
   Should return: `{"status":"ok","message":"FNCP API is running"}`

### Step 4: Update Frontend Environment for Production

**IMPORTANT**: Update the production API URL with your actual Render backend URL:

Edit `/home/pawel/fncp/frontend/src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://YOUR-ACTUAL-BACKEND-URL.onrender.com/api'
};
```

Replace `YOUR-ACTUAL-BACKEND-URL` with the URL from step 7 above.

---

## Part 2: Deploy Frontend to Render.com (Static Site)

### Option A: Deploy Frontend as Static Site on Render

1. Click **"New +"** → **"Static Site"**

2. Select your `fncp-app` repository

3. Configure:
   - **Name**: `fncp-frontend`
   - **Branch**: `main`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build -- --configuration=production`
   - **Publish Directory**: `dist/frontend/browser`

4. Click **"Create Static Site"**

5. Your web app will be available at:
   ```
   https://fncp-frontend.onrender.com
   ```

### Option B: Deploy Frontend to Vercel (Alternative - Faster)

1. Go to https://vercel.com and sign up with GitHub

2. Click "Add New Project" → Import your repository

3. Configure:
   - **Framework Preset**: Angular
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build -- --configuration=production`
   - **Output Directory**: `dist/frontend/browser`

4. Click "Deploy"

5. Your web app will be available at:
   ```
   https://fncp-app.vercel.app
   ```

---

## Part 3: Rebuild Mobile App for Production

### Step 1: Update Environment with Real Backend URL

After deploying the backend, update the production environment file:

Edit `/home/pawel/fncp/frontend/src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://fncp-backend.onrender.com/api'  // Your actual Render URL
};
```

### Step 2: Rebuild Production APK

```bash
cd /home/pawel/fncp/frontend

# Rebuild Angular app with production config
npm run build -- --configuration=production

# Sync with Capacitor
npx cap sync android

# Build signed release APK
cd android
./gradlew assembleRelease
```

Your signed APK will be at:
```
/home/pawel/fncp/frontend/android/app/build/outputs/apk/release/app-release.apk
```

---

## Part 4: Publish to Google Play Store

### Prerequisites
- Google Play Developer account ($25 one-time fee)
- Signed release APK (created above)
- App assets (icons, screenshots, descriptions)

### Step 1: Create Google Play Developer Account

1. Go to: https://play.google.com/console/signup
2. Pay the $25 registration fee
3. Complete your account profile

### Step 2: Create New App

1. In Play Console, click **"Create app"**

2. Fill in app details:
   - **App name**: FNCP - Spending Tracker
   - **Default language**: Polish (or your preferred language)
   - **App or game**: App
   - **Free or paid**: Free

3. Complete declarations (privacy policy, content rating, etc.)

### Step 3: Prepare App Assets

You'll need to prepare:

#### App Icon:
- **Adaptive Icon** (512x512 PNG with transparency)
- Recommendation: Use https://www.figma.com or https://www.canva.com

#### Screenshots (at least 2 per device type):
- **Phone**: 1080x1920 or 1080x2340 pixels
- **7-inch Tablet** (optional): 1200x1920 pixels
- **10-inch Tablet** (optional): 1600x2560 pixels

Take screenshots using your Android device or emulator.

#### Feature Graphic:
- **Size**: 1024x500 pixels
- Used in Play Store listing

#### App Description:
```
FNCP is a simple and effective spending tracker that helps you manage your daily expenses.

Features:
✓ Track daily spending with custom or predefined categories
✓ View spending history by date
✓ Export data to CSV for analysis
✓ Manage custom spending headings
✓ Secure authentication with JWT
✓ Clean and intuitive interface

Perfect for individuals who want to keep track of their finances without complicated features.
```

### Step 4: Upload APK

1. In Play Console, go to **"Release" → "Production"**

2. Click **"Create new release"**

3. Upload your APK:
   ```
   /home/pawel/fncp/frontend/android/app/build/outputs/apk/release/app-release.apk
   ```

4. Fill in release notes:
   ```
   Initial release of FNCP Spending Tracker
   - Track daily expenses
   - Custom and predefined categories
   - CSV export functionality
   - Secure user authentication
   ```

### Step 5: Complete Store Listing

1. **Store Listing** section:
   - Upload app icon
   - Upload feature graphic
   - Upload screenshots (minimum 2 for phone)
   - Write short description (80 chars max)
   - Write full description (see above)
   - Add contact email (your email)

2. **Content Rating**:
   - Complete questionnaire
   - FNCP will likely get "Everyone" rating

3. **App Content**:
   - Privacy policy: Either create one or use "This app doesn't collect user data"
   - Target audience: Adults 18+
   - News app: No

4. **Pricing & Distribution**:
   - Select countries (Poland, or worldwide)
   - Confirm it's free
   - Accept content guidelines

### Step 6: Submit for Review

1. Review all sections - they must have green checkmarks

2. Click **"Send for Review"**

3. Review process takes 1-7 days typically

4. You'll receive email notifications about the review status

### Step 7: After Approval

Once approved, your app will be live on Google Play Store!

Users can download it from:
```
https://play.google.com/store/apps/details?id=com.fncp.app
```

---

## Important Files to Keep Secure

### Keystore File (CRITICAL - DO NOT LOSE!)
```
/home/pawel/fncp/frontend/android/fncp-release-key.keystore
```

**⚠️ WARNING**: This file is required for all future app updates. Keep multiple backups:
1. External hard drive
2. Cloud storage (encrypted)
3. USB drive

### Key Properties:
```
Store Password: fncp2025secure
Key Password: fncp2025secure
Key Alias: fncp
```

### Backup Command:
```bash
# Create backup
cp /home/pawel/fncp/frontend/android/fncp-release-key.keystore ~/Backups/
cp /home/pawel/fncp/frontend/android/key.properties ~/Backups/
```

---

## Updating the App (Future Releases)

### For Backend Updates:
```bash
cd /home/pawel/fncp/backend
git add .
git commit -m "Update: description of changes"
git push
```
Render.com will auto-deploy within 2-5 minutes.

### For Frontend Web Updates:
```bash
cd /home/pawel/fncp/frontend
git add .
git commit -m "Update: description of changes"
git push
```
Render/Vercel will auto-deploy within 1-3 minutes.

### For Mobile App Updates:
1. Update version in `android/app/build.gradle`:
   ```gradle
   versionCode 2  // Increment by 1
   versionName "1.1"  // Update version string
   ```

2. Rebuild APK:
   ```bash
   npm run build -- --configuration=production
   npx cap sync android
   cd android && ./gradlew assembleRelease
   ```

3. Upload new APK to Play Store (Production → Create new release)

---

## Monitoring & Maintenance

### Render.com Dashboard:
- View logs: Dashboard → Service → Logs tab
- Monitor metrics: CPU, Memory usage
- Free tier: Spins down after 15 min inactivity, boots up on request (~30s delay)

### Play Console:
- View installs, crashes, ratings
- Read user reviews and respond
- Monitor pre-launch reports

### Database Backups (SQLite on Render):
**IMPORTANT**: Free tier doesn't persist data between deploys!

For production, consider:
1. Migrating to PostgreSQL (Render's free PostgreSQL tier)
2. Setting up automated backups
3. Using render-persistent-disk (paid feature)

---

## Troubleshooting

### Backend Not Responding:
- Check Render logs for errors
- Verify environment variables are set
- Test with: `curl https://your-backend.onrender.com/health`

### Mobile App Can't Connect:
- Verify backend URL in `environment.prod.ts`
- Check if backend is running (Render free tier spins down after inactivity)
- Ensure `capacitor.config.ts` has `androidScheme: 'https'`

### APK Upload Failed:
- Increment `versionCode` in `build.gradle`
- Ensure APK is signed (check with `jarsigner -verify`)
- APK size must be under 150 MB

---

## Costs Summary

### Render.com:
- **Free Tier**: $0/month
  - 750 hours/month (enough for 1 service running 24/7)
  - Spins down after 15 min inactivity
  - 100 GB bandwidth/month
- **Paid Tier**: $7/month per service (if you need always-on)

### Vercel (Alternative for Frontend):
- **Free Tier**: $0/month
  - 100 GB bandwidth
  - Always-on, no spin-down

### Google Play Store:
- **One-time**: $25 registration fee
- **Ongoing**: $0 (for free apps)

### Total Minimum Cost:
- **Initial**: $25 (Google Play registration)
- **Monthly**: $0 (using free tiers)

---

## Support & Resources

- **Render Documentation**: https://render.com/docs
- **Capacitor Docs**: https://capacitorjs.com/docs
- **Google Play Console Help**: https://support.google.com/googleplay/android-developer
- **Angular Docs**: https://angular.io/docs

---

## Next Steps Checklist

- [ ] Push code to GitHub
- [ ] Deploy backend to Render.com
- [ ] Update `environment.prod.ts` with real backend URL
- [ ] Deploy frontend to Render.com or Vercel
- [ ] Rebuild mobile APK with production backend URL
- [ ] Create Google Play Developer account ($25)
- [ ] Prepare app assets (icons, screenshots)
- [ ] Upload APK to Play Store
- [ ] Complete store listing
- [ ] Submit for review
- [ ] Backup keystore file securely
- [ ] Celebrate your deployed app! 🎉

---

**Created**: November 25, 2025
**Last Updated**: November 25, 2025
