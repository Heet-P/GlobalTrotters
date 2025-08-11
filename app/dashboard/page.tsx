"use client";
import { useEffect, useState } from "react";
import { createSupabaseClient } from "@/lib/supabase/client";
import Link from "next/link";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { useRouter } from "next/navigation";
import TripsBrowser from "./TripsBrowser";

dayjs.extend(isSameOrBefore);

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [itineraries, setItineraries] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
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
        // Fetch data in parallel
        const [itinerariesResponse, activitiesResponse] = await Promise.all([
          supabase
            .from("itinerary")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false }),
          supabase
            .from("activities")
            .select("*")
            .eq("user_id", user.id)
        ]);

        setItineraries(itinerariesResponse.data || []);
        setActivities(activitiesResponse.data || []);
      } catch (error) {
        console.error('Data fetch error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Set up real-time subscriptions with error handling
    const setupSubscriptions = async () => {
      try {
        const itinerariesSubscription = supabase
          .channel('user_itineraries_changes')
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

        const activitiesSubscription = supabase
          .channel('user_activities_changes')
          .on('postgres_changes', 
            { 
              event: '*', 
              schema: 'public', 
              table: 'activities',
              filter: `user_id=eq.${user.id}`
            },
            (payload) => {
              if (payload.eventType === 'INSERT') {
                setActivities(prev => [...prev, payload.new]);
              } else if (payload.eventType === 'DELETE') {
                setActivities(prev => prev.filter(activity => activity.id !== payload.old.id));
              } else if (payload.eventType === 'UPDATE') {
                setActivities(prev => prev.map(activity => 
                  activity.id === payload.new.id ? payload.new : activity
                ));
              }
            }
          )
          .subscribe();

        return () => {
          itinerariesSubscription.unsubscribe();
          activitiesSubscription.unsubscribe();
        };
      } catch (error) {
        console.error('Subscription error:', error);
      }
    };

    setupSubscriptions();
  }, [user, authLoading, supabase]);

  // Calculate real-time stats
  const activeTrips = itineraries.filter(trip => 
    dayjs().isSameOrBefore(dayjs(trip.end_date))
  ).length;

  const totalActivities = activities.length;
  const totalSpent = activities.reduce((sum, activity) => 
    sum + Number(activity.cost || 0), 0
  );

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
          {/* Skeleton Loading */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-24"></div>
                  </div>
                  <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-8 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{activeTrips}</div>
                <div className="text-sm text-gray-600">Active Trips</div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-xl">✈️</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{totalActivities}</div>
                <div className="text-sm text-gray-600">Total Activities</div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-xl">🎯</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">₹{totalSpent.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Total Spent</div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-xl">💰</span>
              </div>
            </div>
          </div>
        </div>

        {/* Trips Browser */}
        <TripsBrowser itineraries={itineraries} />

        {/* Floating Action Button */}
        <Link
          href="/itinerary"
          className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-colors z-50"
        >
          <span className="text-2xl">+</span>
        </Link>
      </div>
    </div>
  );
}