import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signOutAction } from "../(auth)/actions";
import Link from "next/link";
import dayjs from "dayjs";
import TripsBrowser from "./TripsBrowser";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    redirect("/login");
  }

  // Fetch user's itineraries
  const { data: itineraries } = await supabase
    .from("itinerary")
    .select("*")
    .eq("user_id", data.user.id);

  // Fetch user's activities
  let activities: any[] = [];
  if (itineraries && itineraries.length > 0) {
    const itineraryIds = itineraries.map(trip => trip.id);
    const { data: activitiesData } = await supabase
      .from("activities")
      .select("*")
      .in("itinerary_id", itineraryIds);
    activities = activitiesData || [];
  }

  // Calculate stats
  const today = dayjs();
  const activeTrips = itineraries?.filter(trip => 
    dayjs(trip.end_date).isAfter(today) || dayjs(trip.end_date).isSame(today, 'day')
  ).length || 0;
  const totalActivities = activities.length;
  const totalSpent = activities.reduce((sum, activity) => 
    sum + Number(activity.cost || 0), 0
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Banner Section */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-8 mb-8 text-white">
          <div className="text-center">
            <h2 className="text-3xl font-bold mb-2">Welcome back, {data.user.email?.split('@')[0]}!</h2>
            <p className="text-blue-100 text-lg">Ready to plan your next adventure?</p>
          </div>
        </div>

        {/* Trips Browser with Search/Filter/Sort/Group */}
        <TripsBrowser itineraries={itineraries || []} />

        {/* Top Regional Selections */}
        <section className="mb-8">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Top Regional Selections</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { name: "Asia", icon: "", color: "from-red-500 to-pink-500" },
              { name: "Europe", icon: "🏛️", color: "from-blue-500 to-purple-500" },
              { name: "Americas", icon: "🗽", color: "from-green-500 to-teal-500" },
              { name: "Africa", icon: "🦁", color: "from-yellow-500 to-orange-500" },
              { name: "Oceania", icon: "🏝️", color: "from-indigo-500 to-blue-500" }
            ].map((region, index) => (
              <div
                key={index}
                className={`bg-gradient-to-br ${region.color} rounded-lg p-6 text-white cursor-pointer hover:shadow-lg transition-all transform hover:-translate-y-1`}
              >
                <div className="text-3xl mb-2">{region.icon}</div>
                <h4 className="font-semibold">{region.name}</h4>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Cards */}
        <section className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-2xl font-bold text-blue-600">{activeTrips}</div>
              <div className="text-sm text-gray-600">Active Trips</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-2xl font-bold text-green-600">{totalActivities}</div>
              <div className="text-sm text-gray-600">Total Activities</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="text-2xl font-bold text-purple-600">₹{totalSpent.toLocaleString()}</div>
              <div className="text-sm text-gray-600">Total Spent</div>
            </div>
          </div>
        </section>
      </div>

      {/* Floating Action Button */}
      <Link
        href="/itinerary"
        className="fixed bottom-6 right-6 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
      >
        <div className="flex items-center space-x-2">
          <span className="text-2xl">+</span>
          <span className="font-medium">Plan a trip</span>
        </div>
      </Link>
    </div>
  );
}