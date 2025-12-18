'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

export default function TestImage() {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [imagePath, setImagePath] = useState('/barbell.jpg');

  useEffect(() => {
    const imgObj = new window.Image();
    imgObj.src = imagePath;

    imgObj.onload = () => setImageLoaded(true);
    imgObj.onerror = () => setImageError(true);
  }, [imagePath]);

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">Image Test</h1>

      <div className="mb-8 p-6 bg-gray-800 rounded-lg max-w-2xl">
        <h2 className="text-xl font-semibold mb-4">Image Information</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Image Path:</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={imagePath}
                onChange={(e) => setImagePath(e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-700 rounded text-white"
              />
            </div>
          </div>

          <div className="p-4 bg-gray-700 rounded">
            <p className="font-mono text-sm">
              Status: {imageLoaded ? '✅ Loaded' : imageError ? '❌ Error loading image' : '⏳ Loading...'}
            </p>
            {imageError && (
              <p className="text-red-400 text-sm mt-2">
                Could not load image from: {imagePath}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <div>
          <h3 className="text-xl font-semibold mb-4">Test 1: Direct Image</h3>
          <div className="relative w-full h-64 bg-gray-800 rounded-lg overflow-hidden">
            {imageLoaded ? (
              <Image
                fill
                src={imagePath}
                alt="Test"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-700 text-gray-400">
                {imageError ? 'Image not found' : 'Loading...'}
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-semibold mb-4">Test 2: Background Image</h3>
          <div
            className="w-full h-64 rounded-lg overflow-hidden"
            style={{
              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.7)), url(${imagePath})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              position: 'relative'
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center text-white p-4">
              <div className="text-center">
                <p className="text-lg font-medium mb-2">Background Image Test</p>
                <p className="text-sm opacity-80">
                  {imageLoaded ? 'Background loaded successfully' : 'Loading background...'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
