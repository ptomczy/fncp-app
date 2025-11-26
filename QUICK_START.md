# FNCP Quick Start Guide

## What's Been Prepared

✅ **Production-ready signed APK**: `/home/pawel/fncp/frontend/android/app/build/outputs/apk/release/app-release.apk`

✅ **Render.com configuration**: Backend deployment ready

✅ **Environment-based API URLs**: Development and production environments configured

✅ **Release keystore**: Generated and configured for app signing

---

## Quick Deployment Steps

### 1. Deploy to Render.com (5 minutes)

```bash
# Initialize git and push to GitHub
cd /home/pawel/fncp
git init
git add .
git commit -m "Production ready"

# Create repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/fncp-app.git
git push -u origin main
```

Then go to https://render.com:
- Click "New +" → "Web Service"
- Connect your GitHub repo
- Root Directory: `backend`
- Build: `npm install && npm run build`
- Start: `npm start`
- Add environment variables (see DEPLOYMENT_GUIDE.md)

### 2. Update Production API URL

Once Render gives you a URL (e.g., `https://fncp-backend.onrender.com`):

Edit `frontend/src/environments/environment.prod.ts`:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://YOUR-RENDER-URL.onrender.com/api'
};
```

### 3. Rebuild Mobile APK

```bash
cd /home/pawel/fncp/frontend
npm run build -- --configuration=production
npx cap sync android
cd android && ./gradlew assembleRelease
```

### 4. Upload to Play Store

- Create Google Play Developer account ($25)
- Upload APK from: `frontend/android/app/build/outputs/apk/release/app-release.apk`
- Follow detailed steps in DEPLOYMENT_GUIDE.md

---

## Critical Files

### Keystore (BACKUP IMMEDIATELY!)
```
Location: /home/pawel/fncp/frontend/android/fncp-release-key.keystore
Password: fncp2025secure
Alias: fncp
```

**⚠️ If you lose this file, you cannot update your app on Play Store!**

Backup now:
```bash
cp /home/pawel/fncp/frontend/android/fncp-release-key.keystore ~/Backups/
cp /home/pawel/fncp/frontend/android/key.properties ~/Backups/
```

---

## File Locations

```
📁 fncp/
├── 📄 DEPLOYMENT_GUIDE.md       ← Full deployment instructions
├── 📄 QUICK_START.md            ← This file
├── 📄 CLAUDE.md                 ← Project documentation
├── 📁 backend/
│   ├── 📄 render.yaml           ← Render deployment config
│   └── 📄 .env                  ← Keep this secret!
└── 📁 frontend/
    ├── 📁 src/environments/
    │   ├── 📄 environment.ts     ← Development API URL
    │   └── 📄 environment.prod.ts ← Production API URL (UPDATE THIS!)
    ├── 📄 capacitor.config.ts    ← Mobile app config
    └── 📁 android/
        ├── 📄 fncp-release-key.keystore  ← BACKUP THIS!
        ├── 📄 key.properties              ← BACKUP THIS!
        └── 📁 app/build/outputs/apk/release/
            └── 📄 app-release.apk ← Ready for Play Store!
```

---

## Cost Breakdown

| Service | Cost | Note |
|---------|------|------|
| Render.com Backend | **FREE** | Spins down after 15 min inactivity |
| Frontend (Render/Vercel) | **FREE** | Always-on |
| Google Play Registration | **$25 one-time** | Required to publish |
| **Total First Month** | **$25** | Then $0/month |

---

## Testing Before Deployment

### Test Backend Locally:
```bash
cd backend && npm run dev
curl http://localhost:3000/health
```

### Test Frontend Locally:
```bash
cd frontend && npm start
# Open http://localhost:4200
```

### Test APK on Device:
```bash
adb install frontend/android/app/build/outputs/apk/release/app-release.apk
```

---

## Need Help?

- **Full Guide**: See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
- **Project Info**: See [CLAUDE.md](./CLAUDE.md)
- **Render Docs**: https://render.com/docs
- **Play Console**: https://support.google.com/googleplay/android-developer

---

**Your signed APK is ready at:**
```
/home/pawel/fncp/frontend/android/app/build/outputs/apk/release/app-release.apk
```

**Next step:** Follow DEPLOYMENT_GUIDE.md to deploy your backend and publish to Play Store!
