# ⚡ Quick Start - Deploy in 5 Minutes

## Windows Users

1. Open Command Prompt in the `nexusai` folder
2. Run:
```cmd
deploy.bat
```
3. Follow the prompts
4. Copy your live URL!

## Mac/Linux Users

1. Open Terminal in the `nexusai` folder
2. Make script executable:
```bash
chmod +x deploy.sh
```
3. Run:
```bash
./deploy.sh
```
4. Copy your live URL!

## Manual Deployment

```bash
# 1. Build
npm run build

# 2. Install Vercel CLI (if not installed)
npm i -g vercel

# 3. Deploy
vercel --prod
```

## After Deployment

1. **Update README.md** - Replace placeholder URL with your actual Vercel URL
2. **Test Live Site** - Open the URL and try different questions
3. **Record Demo** - See DEPLOYMENT.md for video script
4. **Take Screenshots** - Capture 5 key screens
5. **Submit to Hackathon** - Use Devpost checklist in DEPLOYMENT.md

## Need Help?

- Build errors? Run `npm install` first
- Vercel issues? Try `vercel --prod --force`
- Questions? Check DEPLOYMENT.md for detailed guide

---

**🎉 That's it! Your NexusAI is now live!**
