#!/bin/bash

echo "🚀 NexusAI Deployment Script"
echo "=============================="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Make sure you're in the nexusai directory."
    exit 1
fi

echo "📦 Step 1: Installing dependencies..."
npm install

echo ""
echo "🔨 Step 2: Building project..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed! Please fix errors and try again."
    exit 1
fi

echo ""
echo "✅ Build successful!"
echo ""
echo "🌐 Step 3: Deploying to Vercel..."
echo ""

# Check if vercel is installed
if ! command -v vercel &> /dev/null; then
    echo "📥 Vercel CLI not found. Installing..."
    npm i -g vercel
fi

echo ""
echo "🚀 Deploying to production..."
vercel --prod

echo ""
echo "=============================="
echo "✅ Deployment Complete!"
echo ""
echo "📋 Next Steps:"
echo "1. Copy your live URL from above"
echo "2. Update README.md with the URL"
echo "3. Record your demo video"
echo "4. Take screenshots"
echo "5. Submit to hackathon!"
echo ""
echo "📖 See DEPLOYMENT.md for detailed guide"
echo "=============================="
