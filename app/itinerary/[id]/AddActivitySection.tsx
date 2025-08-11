"use client";
import { useState, useEffect } from "react";
import { createSupabaseClient } from "@/lib/supabase/client";
import dayjs from "dayjs";
import AddActivityForm from "./AddActivityForm";

interface Activity {
  id: string;
  name: string;
  cost: number;
  day: string;
  itinerary_id: string;
}

interface Itinerary {
  id: string;
  title: string;
  destination: string;
  start_date: string;
  end_date: string;
  travelers: number;
}

interface AddActivitySectionProps {
  itinerary: Itinerary;
  days: string[];
  activitiesByDay: Record<string, Activity[]>;
}

export default function AddActivitySection({ 
  itinerary, 
  days, 
  activitiesByDay: initialActivitiesByDay 
}: AddActivitySectionProps) {
  const [selectedDay, setSelectedDay] = useState(days[0] || "");
  const [showFormForDay, setShowFormForDay] = useState<string | null>(null);
  const [activitiesByDay, setActivitiesByDay] = useState(initialActivitiesByDay);
  const supabase = createSupabaseClient();

  useEffect(() => {
    // Set up real-time subscription for activities in this itinerary
    const activitiesSubscription = supabase
      .channel(`itinerary_${itinerary.id}_activities`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'activities',
          filter: `itinerary_id=eq.${itinerary.id}`
        },
        (payload) => {
          console.log('Activity change:', payload);
          if (payload.eventType === 'INSERT') {
            const newActivity = payload.new as Activity;
            setActivitiesByDay(prev => ({
              ...prev,
              [newActivity.day]: [...(prev[newActivity.day] || []), newActivity]
            }));
          } else if (payload.eventType === 'DELETE') {
            const deletedActivity = payload.old as Activity;
            setActivitiesByDay(prev => ({
              ...prev,
              [deletedActivity.day]: (prev[deletedActivity.day] || []).filter(
                activity => activity.id !== deletedActivity.id
              )
            }));
          } else if (payload.eventType === 'UPDATE') {
            const updatedActivity = payload.new as Activity;
            setActivitiesByDay(prev => ({
              ...prev,
              [updatedActivity.day]: (prev[updatedActivity.day] || []).map(
                activity => activity.id === updatedActivity.id ? updatedActivity : activity
              )
            }));
          }
        }
      )
      .subscribe();

    return () => {
      activitiesSubscription.unsubscribe();
    };
  }, [itinerary.id, supabase]);

  const currentActivities = activitiesByDay[selectedDay] || [];
  const totalDayCost = currentActivities.reduce((sum, activity) => 
    sum + Number(activity.cost || 0), 0
  );

  return (
    <div className="bg-white rounded-xl shadow-lg p-8">
      {/* Real-time Status */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-center">
          <div className="w-3 h-3 bg-green-500 rounded-full mr-3 animate-pulse"></div>
          <span className="text-green-800 font-medium">Real-time updates enabled</span>
        </div>
      </div>

      {/* Day Selector */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Activities</h2>
          <div className="flex items-center space-x-2">
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {days.map((day) => (
                <option key={day} value={day}>
                  {dayjs(day).format("MMM DD, YYYY")}
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowFormForDay(selectedDay)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Activity
            </button>
          </div>
        </div>

        {/* Quick Day Navigation */}
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {days.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedDay === day
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {dayjs(day).format("MMM DD")}
            </button>
          ))}
        </div>
      </div>

      {/* Activities for Selected Day */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            {dayjs(selectedDay).format("MMMM DD, YYYY")}
          </h3>
          <div className="text-lg font-semibold text-purple-600">
            ₹{totalDayCost.toLocaleString()}
          </div>
        </div>

        {currentActivities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No activities planned for this day
          </div>
        ) : (
          <div className="space-y-3">
            {currentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <div className="font-medium text-gray-800">{activity.name}</div>
                </div>
                <div className="text-lg font-semibold text-purple-600">
                  ₹{Number(activity.cost).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

            {/* Add Activity Form */}
            {showFormForDay && (
        <AddActivityForm
          itineraryId={itinerary.id}
          day={showFormForDay}
          onActivityAdded={() => setShowFormForDay(null)}
        />
      )}
    </div>
  );
}