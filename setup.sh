#!/bin/bash

echo "📦 Installing dependencies..."

# Install root dependencies
npm install

echo "✅ Dependencies installed!"
echo ""
echo "🚀 Project setup complete!"
echo ""
echo "To start development:"
echo "  npm run dev              # Start both backend and frontend"
echo ""
echo "To start individual services:"
echo "  npm run backend         # Start backend only"
echo "  npm run frontend        # Start frontend only"
echo ""
echo "API Documentation will be available at:"
echo "  http://localhost:5000/api-docs"
echo ""
echo "Frontend will be available at:"
echo "  http://localhost:3000"
