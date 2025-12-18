'use client';

import { useEffect, useState } from 'react';

export default function TestBackground() {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.src = '/dabell.jpg';

    img.onload = () => setImageLoaded(true);
    img.onerror = () => setImageError(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-900 text-white">
      <h1 className="text-2xl font-bold mb-4">የጀርባ ምስል መሞከሪያ</h1>

      <div className="mb-6 p-4 bg-gray-800 rounded-lg">
        <p className="mb-2">የምስል መንገድ፡ <code>/dabell.jpg</code></p>
        <p className="mb-2">
          ሁኔታ፡ {imageLoaded ? '✅ ተጭኗል' : imageError ? '❌ ምስሉን በመጫን ላይ ስህተት' : '⏳ በመጫን ላይ...'}
        </p>
      </div>

      <div
        className="w-full max-w-2xl h-64 bg-cover bg-center rounded-lg border border-gray-700 flex items-center justify-center"
        style={{ backgroundImage: 'url(/dabell.jpg)' }}
      >
        <div className="bg-black bg-opacity-70 px-4 py-2 rounded">
          ጀርባው እንዲህ ይመስላል
        </div>
      </div>

      <div className="mt-8 text-center">
        <p className="text-gray-400">ከላይ ምስሉን ካላየህ እባክህ ይህን ተመልከት፡</p>
        <ul className="list-disc text-left mt-2 text-gray-300 max-w-md mx-auto">
          <li>ምስሉ በ<code>public</code> ፎልደር ውስጥ ነው?</li>
          <li>የፋይሉ ስም ትክክል ተጻፎታል? (የታላቅና የትንንሽ ፊደል ይታሰብ)</li>
          <li>ምስሉ ትክክለኛ የፋይል ቅጥያ አለው?</li>
        </ul>
      </div>
    </div>
  );
}
