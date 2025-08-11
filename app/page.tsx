import Link from "next/link";

export default function Home() {
  // Sample trip images - you can replace these with your actual images
  const tripImages = [
    { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop", alt: "Mountain Adventure" },
    { src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop", alt: "Beach Paradise" },
    { src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop", alt: "Forest Trek" },
    { src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&h=300&fit=crop", alt: "City Exploration" },
    { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop", alt: "Desert Safari" },
    { src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop", alt: "Island Getaway" },
    { src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=300&fit=crop", alt: "Mountain Climbing" },
    { src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&h=300&fit=crop", alt: "Urban Adventure" },
    { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop", alt: "Wildlife Safari" },
    { src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=300&fit=crop", alt: "Tropical Paradise" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-6">
            Plan your next adventure with{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              GlobalTrotter
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Create detailed itineraries, track your travel budget, and discover amazing destinations. 
            Your perfect journey starts here.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl">✈️</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Create Itineraries</h3>
            <p className="text-gray-600 mb-4">Plan your trips day by day with detailed activities and schedules.</p>
            <Link 
              href="/signup" 
              className="inline-flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Get Started
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl">��</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Track Budget</h3>
            <p className="text-gray-600 mb-4">Monitor your travel expenses and stay within your budget.</p>
            <Link 
              href="/signup" 
              className="inline-flex items-center justify-center px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
            >
              Start Planning
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-xl transition-shadow">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-2xl">��</span>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">Discover Places</h3>
            <p className="text-gray-600 mb-4">Explore new destinations and create unforgettable memories.</p>
            <Link 
              href="/signup" 
              className="inline-flex items-center justify-center px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors"
            >
              Explore Now
            </Link>
          </div>
        </div>

        {/* Infinity Scroller */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">Inspiring Destinations</h2>
          <div className="relative overflow-hidden">
            <div className="flex animate-scroll">
              {/* First set of images */}
              {tripImages.map((image, index) => (
                <div key={index} className="flex-shrink-0 mx-2">
                  <div className="w-80 h-48 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                    <img 
                      src={image.src} 
                      alt={image.alt}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </div>
              ))}
              {/* Duplicate set for seamless loop */}
              {tripImages.map((image, index) => (
                <div key={`duplicate-${index}`} className="flex-shrink-0 mx-2">
                  <div className="w-80 h-48 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                    <img 
                      src={image.src} 
                      alt={image.alt}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">Ready to start your journey?</h2>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link 
              href="/signup" 
              className="inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:scale-105"
            >
              <span className="mr-2">🚀</span>
              Create Account
            </Link>
            <Link 
              href="/login" 
              className="inline-flex items-center justify-center px-8 py-4 border-2 border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-600 hover:text-white transition-all"
            >
              <span className="mr-2">🔑</span>
              Log In
            </Link>
            <Link 
              href="/dashboard" 
              className="inline-flex items-center justify-center px-8 py-4 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
            >
              <span className="mr-2">📊</span>
              Dashboard
            </Link>
          </div>
        </div>

        {/* Features Preview */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center p-4">
            <div className="text-3xl mb-2">📅</div>
            <h4 className="font-semibold text-gray-800">Day-by-Day Planning</h4>
          </div>
          <div className="text-center p-4">
            <div className="text-3xl mb-2">💳</div>
            <h4 className="font-semibold text-gray-800">Budget Tracking</h4>
          </div>
          <div className="text-center p-4">
            <div className="text-3xl mb-2">📱</div>
            <h4 className="font-semibold text-gray-800">Mobile Friendly</h4>
          </div>
          <div className="text-center p-4">
            <div className="text-3xl mb-2">🔒</div>
            <h4 className="font-semibold text-gray-800">Secure & Private</h4>
          </div>
        </div>
      </div>
    </div>
  );
}