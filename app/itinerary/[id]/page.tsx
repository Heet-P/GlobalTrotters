"use client";
import { useEffect, useState } from "react";
import { createSupabaseClient } from "@/lib/supabase/client";
import Link from "next/link";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";

export default function ItineraryList() {
  const [user, setUser] = useState<any>(null);
  const [itineraries, setItineraries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();
  const supabase = createSupabaseClient();

  useEffect(() => {
    // Check authentication with timeout
    const checkAuth = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          router.push('/login');
          return;
        }
        setUser(user);
      } catch (error) {
        console.error('Auth error:', error);
        router.push('/login');
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuth();
  }, [supabase.auth, router]);

  useEffect(() => {
    if (!user || authLoading) return;

    // Fetch initial data with timeout
    const fetchData = async () => {
      setLoading(true);
      
      try {
        const { data: userItineraries } = await supabase
          .from("itinerary")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        setItineraries(userItineraries || []);
      } catch (error) {
        console.error('Data fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Set up real-time subscription with error handling
    const setupSubscription = async () => {
      try {
        const itinerariesSubscription = supabase
          .channel('user_itineraries_list_changes')
          .on('postgres_changes', 
            { 
              event: '*', 
              schema: 'public', 
              table: 'itinerary',
              filter: `user_id=eq.${user.id}`
            },
            (payload) => {
              if (payload.eventType === 'INSERT') {
                setItineraries(prev => [payload.new, ...prev]);
              } else if (payload.eventType === 'DELETE') {
                setItineraries(prev => prev.filter(trip => trip.id !== payload.old.id));
              } else if (payload.eventType === 'UPDATE') {
                setItineraries(prev => prev.map(trip => 
                  trip.id === payload.new.id ? payload.new : trip
                ));
              }
            }
          )
          .subscribe();

        return () => {
          itinerariesSubscription.unsubscribe();
        };
      } catch (error) {
        console.error('Subscription error:', error);
      }
    };

    setupSubscription();
  }, [user, authLoading, supabase]);

  // Show loading only for initial auth check
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Checking authentication...</p>
        </div>
      </div>
    );
  }

  // Show skeleton loading for data fetch
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header Skeleton */}
          <div className="bg-white rounded-xl shadow-lg p-8 mb-8 animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-64 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-32"></div>
          </div>

          {/* Grid Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Real-time Status */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-3 animate-pulse"></div>
            <span className="text-green-800 font-medium">Real-time updates enabled</span>
          </div>
        </div>

        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Your Itineraries</h1>
              <p className="text-gray-600">Total Trips: {itineraries.length}</p>
            </div>
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Itineraries Grid */}
        {itineraries.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">✈️</div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No trips planned yet</h3>
            <p className="text-gray-600 mb-6">Start your journey by creating your first itinerary!</p>
            <Link
              href="/itinerary"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Plan Your First Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {itineraries.map((itinerary) => (
              <Link
                key={itinerary.id}
                href={`/itinerary/${itinerary.id}`}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">{itinerary.title}</h3>
                  <span className="text-sm text-gray-500">
                    {dayjs(itinerary.created_at).format("MMM DD")}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <div>📍 {itinerary.destination}</div>
                  <div>📅 {dayjs(itinerary.start_date).format("MMM DD")} - {dayjs(itinerary.end_date).format("MMM DD, YYYY")}</div>
                  <div>👥 {itinerary.travelers} travelers</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}