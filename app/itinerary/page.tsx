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
  const router = useRouter();
  const supabase = createSupabaseClient();

  useEffect(() => {
    // Check authentication
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);
    };

    checkAuth();
  }, [supabase.auth, router]);

  useEffect(() => {
    if (!user) return;

    // Fetch initial data
    const fetchData = async () => {
      setLoading(true);
      
      const { data: userItineraries } = await supabase
        .from("itinerary")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      setItineraries(userItineraries || []);
      
      setLoading(false);
    };

    fetchData();

    // Set up real-time subscription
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
          console.log('Itinerary list change:', payload);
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
  }, [user, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your itineraries...</p>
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