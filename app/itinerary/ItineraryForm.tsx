"use client";

import React, { useState } from "react";
import { createItinerary } from "./action";

export default function ItineraryForm() {
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    const result = await createItinerary(formData);
    if (result?.success === false) {
      setFeedback(result.message);
    } else {
      setFeedback("Itinerary created successfully!");
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div>
        <label className="block font-medium mb-1">Title</label>
        <input type="text" name="title" className="border rounded px-2 py-1 w-full" required />
      </div>
      <div>
        <label className="block font-medium mb-1">Description</label>
        <textarea name="description" className="border rounded px-2 py-1 w-full" rows={3} />
      </div>
      <div>
        <label className="block font-medium mb-1">Start Date</label>
        <input type="date" name="startDate" className="border rounded px-2 py-1 w-full" required />
      </div>
      <div>
        <label className="block font-medium mb-1">End Date</label>
        <input type="date" name="endDate" className="border rounded px-2 py-1 w-full" required />
      </div>
      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Create Itinerary</button>
      {feedback && (
        <div className="mt-2 text-sm text-green-700">{feedback}</div>
      )}
    </form>
  );
}