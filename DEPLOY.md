# Deploying To Render

## 1. Push the project to GitHub

Create an empty GitHub repository, then run these commands from this project folder:

```powershell
git init
git add .
git commit -m "Initial Countryside Rec draft app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace `YOUR-USERNAME` and `YOUR-REPOSITORY` with the values from GitHub.

## 2. Create the Render site

1. Sign in at https://dashboard.render.com.
2. Select **New**, then **Blueprint**.
3. Connect the GitHub repository.
4. Render will read `render.yaml`.
5. Confirm the service and deploy it.

Render will use:

- Build command: `npm ci && npm run build`
- Publish directory: `dist`
- Service type: Static Site

After deployment, Render provides an `onrender.com` address. Future pushes to the connected branch automatically redeploy the site.
