"use client";
import { useState, useEffect } from "react";
type AddActivityFormProps = {
    itineraryId: string;
    date: string;
    onActivityAdded?: () => void;
  };

  export default function AddActivityForm({
    itineraryId,
    date,
    onActivityAdded,
  }: AddActivityFormProps) {
    const [activityName, setActivityName] = useState("");
    const [cost, setCost] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
  
    // Auto-dismiss success message after 3 seconds
    useEffect(() => {
      if (success) {
        const timer = setTimeout(() => {
          setSuccess("");
        }, 3000); // 3 seconds
        return () => clearTimeout(timer);
      }
    }, [success]);
  
    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();
      setLoading(true);
      setError("");
      setSuccess("");
      
      const res = await fetch("/api/add-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itinerary_id: itineraryId,
          date,
          activity_name: activityName,
          cost: Number(cost),
        }),
      });
      
      setLoading(false);
      
      if (res.ok) {
        setActivityName("");
        setCost("");
        setSuccess("Activity added successfully!");
        setError("");
        //onActivityAdded && onActivityAdded();
      } else {
        const body = await res.json().catch(() => ({}));
        setError(body?.error || "Failed to add activity.");
        setSuccess("");
      }
    }
  
    return (
      <>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Activity Name
              </label>
              <input
                  type="text"
                  placeholder="e.g., Visit Temple, Lunch, Shopping"
                  value={activityName}
                  onChange={e => setActivityName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cost (₹)
              </label>
              <input
                type="number"
                placeholder="0"
                value={cost}
                onChange={e => setCost(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
/>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button 
              type="submit" 
              disabled={loading} 
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Adding...</span>
                </>
              ) : (
                <>
                  <span>✓</span>
                  <span>Add Activity</span>
                </>
              )}
            </button>
            
            <button 
              type="button"
              onClick={() => onActivityAdded && onActivityAdded()}
              className="text-gray-500 hover:text-gray-700 font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
          
          {error && (
            <div className="text-red-600 bg-red-50 border border-red-200 px-4 py-2 rounded-lg">
              {error}
            </div>
          )}
        </form>
        
        {/* Success Notification */}
        {success && (
          <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2 animate-fade-in">
            <span className="text-xl">✅</span>
            <span>{success}</span>
            <button 
              onClick={() => setSuccess("")}
              className="ml-4 text-white hover:text-gray-200 text-lg font-bold"
            >
              ×
            </button>
          </div>
        )}
      </>
    );
  }