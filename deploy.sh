#!/bin/bash
# ===== Marketplace 360° — Google Cloud Run Deploy =====
# Usage: ./deploy.sh [PROJECT_ID] [REGION]

set -e

PROJECT_ID="${1:-marketplace-360}"
REGION="${2:-us-central1}"
SERVICE_NAME="marketplace-360"
IMAGE_NAME="gcr.io/$PROJECT_ID/$SERVICE_NAME"

echo "🚀 Marketplace 360° — Cloud Run Deploy"
echo "========================================"
echo "Project: $PROJECT_ID"
echo "Region:  $REGION"
echo "Service: $SERVICE_NAME"
echo ""

# Step 1: Enable required APIs
echo "📦 Enabling GCP APIs..."
gcloud services enable cloudbuild.googleapis.com run.googleapis.com artifactregistry.googleapis.com --project=$PROJECT_ID

# Step 2: Build with Cloud Build
echo "🔧 Pre-bundling environment variables for production..."
cp .env.local .env.production

echo "🔨 Building image with Cloud Build..."
gcloud builds submit --tag $IMAGE_NAME --project=$PROJECT_ID

echo "🧹 Cleaning up..."
rm -f .env.production

# Step 3: Deploy to Cloud Run
echo "🌐 Deploying to Cloud Run..."
gcloud run deploy $SERVICE_NAME \
  --image $IMAGE_NAME \
  --platform managed \
  --region $REGION \
  --port 8080 \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 10 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production" \
  --project=$PROJECT_ID

# Step 4: Get URL
echo ""
echo "✅ Deploy complete!"
URL=$(gcloud run services describe $SERVICE_NAME --region=$REGION --project=$PROJECT_ID --format='value(status.url)')
echo "🌐 URL: $URL"
echo ""
echo "To set Gemini API key (optional, for AI endpoints):"
echo "  gcloud run services update $SERVICE_NAME --set-env-vars GEMINI_API_KEY=your_key --region=$REGION --project=$PROJECT_ID"
