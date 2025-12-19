'use client';

interface Place {
  place_id: string;
  name: string;
  rating?: number;
  user_ratings_total?: number;
  formatted_address?: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  photos?: Array<{
    photo_reference: string;
  }>;
  types?: string[];
}

interface PlaceDetails extends Place {
  formatted_phone_number?: string;
  opening_hours?: {
    open_now: boolean;
    weekday_text?: string[];
  };
  website?: string;
  reviews?: Array<{
    author_name: string;
    rating: number;
    text: string;
    relative_time_description: string;
  }>;
}

interface ResultsPanelProps {
  places: Place[];
  selectedPlace: PlaceDetails | null;
  isOpen: boolean;
  onClose: () => void;
  onPlaceClick: (placeId: string) => void;
}

export default function ResultsPanel({
  places,
  selectedPlace,
  isOpen,
  onClose,
  onPlaceClick,
}: ResultsPanelProps) {
  const hasContent = places.length > 0 || selectedPlace !== null;
  if (!hasContent) return null;

  return (
    <div
      className={`absolute left-0 top-0 bottom-0 w-full md:w-96 bg-white shadow-2xl z-30 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="h-full overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-semibold">
            {selectedPlace ? selectedPlace.name : 'Search Results'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Selected Place Details */}
        {selectedPlace ? (
          <div className="p-4">
            {/* Photo */}
            {selectedPlace.photos && selectedPlace.photos.length > 0 && (
              <div className="mb-4">
                <img
                  src={`/api/place-photo?photo_reference=${selectedPlace.photos[0].photo_reference}&maxwidth=800`}
                  alt={selectedPlace.name}
                  className="w-full h-48 object-cover rounded-lg"
                />
              </div>
            )}

            {/* Rating */}
            {selectedPlace.rating && (
              <div className="flex items-center gap-2 mb-2">
                <span className="text-yellow-500">★</span>
                <span className="font-semibold">{selectedPlace.rating}</span>
                {selectedPlace.user_ratings_total && (
                  <span className="text-gray-500">
                    ({selectedPlace.user_ratings_total} reviews)
                  </span>
                )}
              </div>
            )}

            {/* Address */}
            {selectedPlace.formatted_address && (
              <p className="text-gray-600 mb-4">{selectedPlace.formatted_address}</p>
            )}

            {/* Phone */}
            {selectedPlace.formatted_phone_number && (
              <p className="text-gray-600 mb-2">{selectedPlace.formatted_phone_number}</p>
            )}

            {/* Opening Hours */}
            {selectedPlace.opening_hours && (
              <div className="mb-4">
                <p className={`font-semibold mb-2 ${selectedPlace.opening_hours.open_now ? 'text-green-600' : 'text-red-600'}`}>
                  {selectedPlace.opening_hours.open_now ? 'Open now' : 'Closed'}
                </p>
                {selectedPlace.opening_hours.weekday_text && (
                  <ul className="text-sm text-gray-600">
                    {selectedPlace.opening_hours.weekday_text.map((hours, index) => (
                      <li key={index}>{hours}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Website */}
            {selectedPlace.website && (
              <a
                href={selectedPlace.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline mb-4 block"
              >
                Visit Website
              </a>
            )}

            {/* Reviews */}
            {selectedPlace.reviews && selectedPlace.reviews.length > 0 && (
              <div className="mt-6">
                <h3 className="font-semibold mb-4">Reviews</h3>
                <div className="space-y-4">
                  {selectedPlace.reviews.slice(0, 3).map((review, index) => (
                    <div key={index} className="border-b border-gray-200 pb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold">{review.author_name}</span>
                        <span className="text-yellow-500">★ {review.rating}</span>
                        <span className="text-gray-500 text-sm">{review.relative_time_description}</span>
                      </div>
                      <p className="text-gray-700 text-sm">{review.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Places List */
          <div className="p-4">
            <p className="text-gray-600 mb-4">{places.length} results found</p>
            <div className="space-y-4">
              {places.map((place) => (
                <div
                  key={place.place_id}
                  onClick={() => onPlaceClick(place.place_id)}
                  className="border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition-shadow"
                >
                  <h3 className="font-semibold mb-2">{place.name}</h3>
                  {place.rating && (
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-yellow-500">★</span>
                      <span>{place.rating}</span>
                      {place.user_ratings_total && (
                        <span className="text-gray-500 text-sm">
                          ({place.user_ratings_total})
                        </span>
                      )}
                    </div>
                  )}
                  {place.formatted_address && (
                    <p className="text-gray-600 text-sm">{place.formatted_address}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

