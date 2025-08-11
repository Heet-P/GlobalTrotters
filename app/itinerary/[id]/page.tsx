import { createSupabaseServerClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import dayjs from "dayjs";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import AddActivitySection from "./AddActivitySection";
import Link from "next/link";
dayjs.extend(isSameOrBefore);

export default async function ItineraryDetailPage({ params }: { params: { id: string } }) {
  const supabase = createSupabaseServerClient();
  const { data: itinerary } = await supabase
    .from("itinerary")
    .select("*")
    .eq("id", params.id)
    .single();
  if (!itinerary) return notFound();

  // Generate days array
  const days: string[] = [];
  let current = dayjs(itinerary.start_date);
  const end = dayjs(itinerary.end_date);
  while (current.isSameOrBefore(end)) {
    days.push(current.format("YYYY-MM-DD"));
    current = current.add(1, "day");
  }

  // Fetch activities for this itinerary
  const { data: activities } = await supabase
    .from("activities")
    .select("*")
    .eq("itinerary_id", itinerary.id);

  // Group activities by day
  const activitiesByDay: Record<string, any[]> = days.reduce((acc, day) => {
    acc[day] = activities?.filter((a: any) => a.date === day) || [];
    return acc;
  }, {} as Record<string, any[]>);

  // Calculate total trip cost
  const totalTripCost = activities?.reduce((sum, activity) => sum + Number(activity.cost), 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-4xl mx-auto p-6">
        {/* Back Button */}
        <div className="mb-6">
          <Link 
            href="/itinerary" 
            className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Back to My Itineraries</span>
          </Link>
        </div>

        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{itinerary.title}</h1>
              <p className="text-gray-600 mt-1">
                {dayjs(itinerary.start_date).format("MMM DD")} - {dayjs(itinerary.end_date).format("MMM DD, YYYY")}
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500 mb-1">Total Trip Cost</div>
              <div className="text-3xl font-bold text-blue-600">₹{totalTripCost.toLocaleString()}</div>
            </div>
          </div>
          {itinerary.description && (
            <p className="text-gray-600 text-lg">{itinerary.description}</p>
          )}
        </div>

        {/* Itinerary Content */}
        <AddActivitySection
          itinerary={itinerary}
          days={days}
          activitiesByDay={activitiesByDay}
        />
      </div>
    </div>
  );
}