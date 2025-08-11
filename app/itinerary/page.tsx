import ItineraryForm from "./ItineraryForm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function ItineraryBuilderPage() {
  const supabase = createSupabaseServerClient();

  // Get the current user
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Please Log In</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to view your itineraries.</p>
          <Link 
            href="/login" 
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  // Fetch only this user's itineraries
  const { data: itineraries, error } = await supabase
    .from("itinerary")
    .select("*")
    .eq("user_id", user.id)
    .order("start_date", { ascending: true });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto p-6">
        {/* Back Button */}
        <div className="mb-6">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Back to Dashboard</span>
          </Link>
        </div>

        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">My Itineraries</h1>
              <p className="text-gray-600">Create and manage your travel plans</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 mb-1">Total Trips</div>
              <div className="text-2xl font-bold text-blue-600">{itineraries?.length || 0}</div>
            </div>
          </div>
        </div>

        {/* Create New Itinerary Section */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Create New Itinerary</h2>
          <ItineraryForm />
        </div>

        {/* Itineraries List */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-6">Your Itineraries</h2>
          
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              Error loading itineraries: {error.message}
            </div>
          )}

          {itineraries?.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {itineraries.map((itinerary: any) => (
                <Link 
                  key={itinerary.id} 
                  href={`/itinerary/${itinerary.id}`}
                  className="block group"
                >
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 transform hover:-translate-y-1">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                        {itinerary.title}
                      </h3>
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-600 text-sm">✈️</span>
                      </div>
                    </div>
                    
                    {itinerary.description && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                        {itinerary.description}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <span>📅</span>
                        <span>
                          {new Date(itinerary.start_date).toLocaleDateString()} - {new Date(itinerary.end_date).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-blue-600 font-medium">
                        View Details →
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🌍</div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Itineraries Yet</h3>
              <p className="text-gray-600 mb-6">Start planning your next adventure by creating your first itinerary!</p>
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                <span className="text-blue-600 text-2xl">+</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}