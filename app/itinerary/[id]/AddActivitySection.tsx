"use client";
import { useState } from "react";
import AddActivityForm from "./AddActivityForm";
import dayjs from "dayjs";

type Activity = {
  id: string;
  activity_name: string;
  cost: number;
  date: string;
};

type Itinerary = {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
};

type AddActivitySectionProps = {
  itinerary: Itinerary;
  days: string[];
  activitiesByDay: Record<string, Activity[]>;
};

export default function AddActivitySection({
  itinerary,
  days,
  activitiesByDay,
}: AddActivitySectionProps) {
  const [showFormForDay, setShowFormForDay] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>(days[0] || "");

  // Get activities for selected day
  const dayActivities = activitiesByDay[selectedDay] || [];
  const totalDayCost = dayActivities.reduce((sum, activity) => sum + Number(activity.cost), 0);

  return (
    <div className="space-y-6">
      {/* Day Selector */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Select Day</h2>
          <div className="text-right">
            <div className="text-sm text-gray-500">Day Cost</div>
            <div className="text-lg font-bold text-blue-600">₹{totalDayCost.toLocaleString()}</div>
          </div>
        </div>
        
        <select
          value={selectedDay}
          onChange={(e) => setSelectedDay(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
        >
          {days.map((day: string) => (
            <option key={day} value={day}>
              {dayjs(day).format("dddd, MMMM DD, YYYY")}
            </option>
          ))}
        </select>
      </div>

      {/* Selected Day Content */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Day Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">
                {dayjs(selectedDay).format("dddd, MMMM DD")}
              </h2>
              <p className="text-blue-100 text-sm">
                {dayjs(selectedDay).format("YYYY-MM-DD")}
              </p>
            </div>
            <div className="text-right">
              <div className="text-white text-sm">Total Spent</div>
              <div className="text-white font-bold text-lg">₹{totalDayCost.toLocaleString()}</div>
            </div>
          </div>
        </div>

        {/* Activities List */}
        <div className="p-6">
          {dayActivities.length > 0 ? (
            <div className="space-y-3 mb-4">
              {dayActivities.map((activity: Activity) => (
                <div key={activity.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="font-medium text-gray-800">{activity.activity_name}</span>
                  </div>
                  <span className="font-semibold text-gray-700">₹{Number(activity.cost).toLocaleString()}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="text-4xl mb-2">📝</div>
              <p>No activities planned for this day</p>
            </div>
          )}

          {/* Add Activity Button */}
          <button
            onClick={() => setShowFormForDay(selectedDay)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <span>+</span>
            <span>Add Activity</span>
          </button>

          {/* Activity Form */}
          {showFormForDay === selectedDay && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <AddActivityForm
                itineraryId={itinerary.id}
                date={selectedDay}
                onActivityAdded={() => setShowFormForDay(null)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Navigation</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {days.map((day: string) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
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
    </div>
  );
}