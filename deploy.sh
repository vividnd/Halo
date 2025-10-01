#!/bin/bash

# Markdown Preview App Deployment Script
echo "🚀 Starting deployment process..."

# Build the project
echo "📦 Building the project..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo ""
    echo "📋 Deployment Options:"
    echo "1. Netlify: Drag and drop the 'build' folder to netlify.com/drop"
    echo "2. Vercel: Run 'npx vercel --prod' (requires Vercel CLI)"
    echo "3. GitHub Pages: Push to GitHub and enable Pages in repository settings"
    echo ""
    echo "🔗 The build folder is ready for deployment!"
else
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi
