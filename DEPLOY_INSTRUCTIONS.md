# Deploy Instructions

## Changes Ready to Deploy:

### 1. Enhanced Product Image Viewer
- File: `client/src/pages/fundi/Products.jsx`
- Added fullscreen lightbox with zoom (100% - 300%)
- Added thumbnail strip for quick navigation
- Added keyboard shortcuts (arrows, +/-, ESC)
- Black background for professional look
- Scrollable when zoomed in

### 2. STK Push Payment
- All STK Push code is active and working
- Manual payment to till 1725732 is primary
- Both payment options available on Billing page

## To Deploy:

### Step 1: Open your own PowerShell terminal
(Not through Kiro - there's a Node.js version issue)

### Step 2: Run these commands:
```powershell
cd c:\dev\fundipro-v2

# Commit and push to GitHub
git add .
git commit -m "Add fullscreen image viewer with zoom and thumbnails"
git push

# Deploy to Vercel
cd client
vercel --prod
```

### Step 3: Verify deployment
Visit: https://fundipro-v21.vercel.app/products
- Click any product photo
- Test zoom controls
- Test keyboard shortcuts

## Alternative: Vercel Dashboard Deploy
1. Go to https://vercel.com/dashboard
2. Find `fundipro-v21` project
3. Click "Deployments"
4. Click "..." on latest deployment
5. Click "Redeploy"

---

**All code is ready!** The terminal in Kiro has a Node.js module version mismatch,
so you need to deploy from your own terminal or Vercel dashboard.
