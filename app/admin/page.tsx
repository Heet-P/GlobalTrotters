"use client";
import { useEffect, useState } from "react";
import { createSupabaseClient } from "@/lib/supabase/client";
import Link from "next/link";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [allItineraries, setAllItineraries] = useState<any[]>([]);
  const [allActivities, setAllActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createSupabaseClient();

  useEffect(() => {
    // Check authentication and admin status
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: userData } = await supabase
        .from("users")
        .select("role")
        .eq("id", user.id)
        .single();

      if (userData?.role !== "admin") {
        router.push('/dashboard');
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
      
      // Fetch users
      const { data: users } = await supabase
        .from("users")
        .select("*")
        .order("created_at", { ascending: false });
      setAllUsers(users || []);

      // Fetch itineraries
      const { data: itineraries } = await supabase
        .from("itinerary")
        .select("*")
        .order("created_at", { ascending: false });
      setAllItineraries(itineraries || []);

      // Fetch activities
      const { data: activities } = await supabase
        .from("activities")
        .select("*");
      setAllActivities(activities || []);
      
      setLoading(false);
    };

    fetchData();

    // Set up real-time subscriptions
    const usersSubscription = supabase
      .channel('users_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'users' },
        (payload) => {
          console.log('Users change:', payload);
          if (payload.eventType === 'INSERT') {
            setAllUsers(prev => [payload.new, ...prev]);
          } else if (payload.eventType === 'DELETE') {
            setAllUsers(prev => prev.filter(user => user.id !== payload.old.id));
          } else if (payload.eventType === 'UPDATE') {
            setAllUsers(prev => prev.map(user => 
              user.id === payload.new.id ? payload.new : user
            ));
          }
        }
      )
      .subscribe();

    const itinerariesSubscription = supabase
      .channel('itineraries_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'itinerary' },
        (payload) => {
          console.log('Itineraries change:', payload);
          if (payload.eventType === 'INSERT') {
            setAllItineraries(prev => [payload.new, ...prev]);
          } else if (payload.eventType === 'DELETE') {
            setAllItineraries(prev => prev.filter(trip => trip.id !== payload.old.id));
          } else if (payload.eventType === 'UPDATE') {
            setAllItineraries(prev => prev.map(trip => 
              trip.id === payload.new.id ? payload.new : trip
            ));
          }
        }
      )
      .subscribe();

    const activitiesSubscription = supabase
      .channel('activities_changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'activities' },
        (payload) => {
          console.log('Activities change:', payload);
          if (payload.eventType === 'INSERT') {
            setAllActivities(prev => [...prev, payload.new]);
          } else if (payload.eventType === 'DELETE') {
            setAllActivities(prev => prev.filter(activity => activity.id !== payload.old.id));
          } else if (payload.eventType === 'UPDATE') {
            setAllActivities(prev => prev.map(activity => 
              activity.id === payload.new.id ? payload.new : activity
            ));
          }
        }
      )
      .subscribe();

    // Cleanup subscriptions
    return () => {
      usersSubscription.unsubscribe();
      itinerariesSubscription.unsubscribe();
      activitiesSubscription.unsubscribe();
    };
  }, [user, supabase]);

  // Calculate stats
  const totalUsers = allUsers.length;
  const totalTrips = allItineraries.length;
  const totalActivities = allActivities.length;
  const totalRevenue = allActivities.reduce((sum, activity) => 
    sum + Number(activity.cost || 0), 0
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
              <p className="text-gray-600">Manage your GlobalTrotter platform</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 mb-1">Logged in as</div>
              <div className="text-lg font-semibold text-purple-600">{user?.email}</div>
            </div>
          </div>
        </div>

        {/* Real-time Status */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-3 animate-pulse"></div>
            <span className="text-green-800 font-medium">Real-time updates enabled</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{totalUsers}</div>
                <div className="text-sm text-gray-600">Total Users</div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-xl">👥</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{totalTrips}</div>
                <div className="text-sm text-gray-600">Total Trips</div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 text-xl">✈️</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">{totalActivities}</div>
                <div className="text-sm text-gray-600">Total Activities</div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-xl">🎯</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">₹{totalRevenue.toLocaleString()}</div>
                <div className="text-sm text-gray-600">Total Revenue</div>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-orange-600 text-xl">💰</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold text-black mb-4">Recent Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-medium text-black">Email</th>
                  <th className="text-left py-3 px-4 font-medium text-black">Role</th>
                  <th className="text-left py-3 px-4 font-medium text-black">Joined</th>
                </tr>
              </thead>
              <tbody>
                {allUsers.slice(0, 10).map((user: any) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 px-4 text-black">{user.email}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.role === 'admin' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-black">
                      {dayjs(user.created_at).format("MMM DD, YYYY")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Admin Actions */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Admin Actions</h2>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/dashboard"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Back to User Dashboard
            </Link>
            <button className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              Export Data
            </button>
            <button className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
              System Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}