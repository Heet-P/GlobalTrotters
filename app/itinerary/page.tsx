import ItineraryForm from "./ItineraryForm";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function ItineraryBuilderPage() {
  const supabase = createSupabaseServerClient();
  const { data: itineraries, error } = await supabase
    .from("itinerary")
    .select("*")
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
          itineraries.map((itinerary:any) => (
            <li key={itinerary.id} className="border rounded p-4">
              <h3 className="font-bold">{itinerary.title}</h3>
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