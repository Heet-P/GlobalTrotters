import ItineraryForm from "./ItineraryForm";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function ItineraryBuilderPage() {
  const supabase = createSupabaseServerClient();

  // Get the current user
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    // Optionally redirect or show an error
    return <main className="p-8 max-w-2xl mx-auto">Please log in to view your itineraries.</main>;
  }

  // Fetch only this user's itineraries
  const { data: itineraries, error } = await supabase
    .from("itinerary")
    .select("*")
    .eq("user_id", user.id) // <-- This line filters by user
    .order("start_date", { ascending: true });

  return (
    <main className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Itinerary Builder</h1>
      <ItineraryForm />
      <hr className="my-8" />
      <h2 className="text-xl font-semibold mb-2">Your Itineraries</h2>
      {error && <p className="text-red-600">Error loading itineraries.</p>}
      <ul className="space-y-4">
      {itineraries?.length ? (
  itineraries.map((itinerary: any) => (
    <li key={itinerary.id} className="border rounded p-4 hover:bg-gray-50 transition">
      <Link href={`/itinerary/${itinerary.id}`}>
        <h3 className="font-bold text-blue-700 hover:underline cursor-pointer">
          {itinerary.title}
        </h3>
      </Link>
      <p>{itinerary.description}</p>
      <p>
        <span className="font-medium">From:</span> {itinerary.start_date}{" "}
        <span className="font-medium">To:</span> {itinerary.end_date}
      </p>
    </li>
  ))
) : (
  <li>No itineraries found.</li>
)}
      </ul>
    </main>
  );
}