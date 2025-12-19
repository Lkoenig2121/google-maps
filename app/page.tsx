"use client";

import { useEffect, useRef, useState, useMemo } from "react";
import { setOptions, importLibrary } from "@googlemaps/js-api-loader";
import FilterButtons from "@/components/FilterButtons";
import ResultsPanel from "@/components/ResultsPanel";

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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MapType = any; // Using any for now since types from importLibrary are dynamic
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MarkerType = any;

export default function Home() {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<MapType | null>(null);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [selectedPlace, setSelectedPlace] = useState<PlaceDetails | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>("restaurant");
  const [loading, setLoading] = useState(true);
  const [markers, setMarkers] = useState<MarkerType[]>([]);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Bright, colorful map styles
  const brightMapStyles = useMemo(
    () => [
      {
        featureType: "all",
        elementType: "geometry",
        stylers: [{ saturation: 20 }, { lightness: 10 }],
      },
      {
        featureType: "water",
        elementType: "geometry",
        stylers: [{ color: "#a2d5f2" }, { lightness: 50 }],
      },
      {
        featureType: "landscape",
        elementType: "geometry",
        stylers: [{ color: "#f5f5f5" }, { lightness: 20 }],
      },
      {
        featureType: "road.highway",
        elementType: "geometry.fill",
        stylers: [{ color: "#ffffff" }, { lightness: 100 }],
      },
      {
        featureType: "road.highway",
        elementType: "geometry.stroke",
        stylers: [{ color: "#cfcfcf" }, { lightness: 40 }],
      },
      {
        featureType: "road.arterial",
        elementType: "geometry",
        stylers: [{ color: "#ffffff" }, { lightness: 20 }],
      },
      {
        featureType: "road.local",
        elementType: "geometry",
        stylers: [{ color: "#ffffff" }, { lightness: 40 }],
      },
      {
        featureType: "poi",
        elementType: "geometry",
        stylers: [{ color: "#f5f5f5" }, { lightness: 21 }],
      },
      {
        featureType: "poi.park",
        elementType: "geometry",
        stylers: [{ color: "#dedede" }, { lightness: 21 }],
      },
      {
        elementType: "labels.text.stroke",
        stylers: [{ color: "#ffffff" }, { visibility: "on" }, { weight: 0.5 }],
      },
      {
        elementType: "labels.text.fill",
        stylers: [{ color: "#333333" }, { lightness: 40 }],
      },
      {
        featureType: "poi",
        elementType: "labels",
        stylers: [{ visibility: "simplified" }],
      },
    ],
    []
  );

  // Initialize map
  useEffect(() => {
    // Add global error handler for Google Maps errors
    const originalError = window.console.error;
    window.console.error = (...args) => {
      // Suppress ApiProjectMapError console errors (they're expected if API key is invalid)
      if (
        args.some(
          (arg) => typeof arg === "string" && arg.includes("ApiProjectMapError")
        )
      ) {
        // Silently handle - this is expected when API key is not configured
        return;
      }
      originalError.apply(console, args);
    };

    const initMap = async () => {
      try {
        const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

        if (!apiKey) {
          console.warn(
            "Google Maps API key not found. Map will show development watermark."
          );
        }

        // Set API options
        setOptions({
          // @ts-expect-error - apiKey is valid but types may not be up to date
          apiKey: apiKey,
          version: "weekly",
        });

        // Import required libraries with error handling
        let Map, Marker, SymbolPath;
        try {
          Map = (await importLibrary("maps")).Map;
          Marker = (await importLibrary("marker")).Marker;
          SymbolPath = (await importLibrary("core")).SymbolPath;
        } catch (libError) {
          console.error("Error loading Google Maps libraries:", libError);
          setLoading(false);
          return;
        }

        // Get user's location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const location = {
                lat: position.coords.latitude,
                lng: position.coords.longitude,
              };
              setUserLocation(location);

              if (mapRef.current) {
                try {
                  const mapInstance = new Map(mapRef.current, {
                    center: location,
                    zoom: 15,
                    mapTypeControl: false,
                    streetViewControl: false,
                    fullscreenControl: false,
                    styles: brightMapStyles as google.maps.MapTypeStyle[],
                    backgroundColor: "#ffffff",
                  });

                  // Add user location marker
                  try {
                    new Marker({
                      position: location,
                      map: mapInstance,
                      icon: {
                        path: SymbolPath.CIRCLE,
                        scale: 8,
                        fillColor: "#4285F4",
                        fillOpacity: 1,
                        strokeColor: "#ffffff",
                        strokeWeight: 2,
                      },
                      title: "Your Location",
                    });
                  } catch (markerError) {
                    console.warn("Could not add location marker:", markerError);
                  }

                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  setMap(mapInstance as any);
                  setLoading(false);
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  fetchPlaces("restaurant", location, mapInstance as any);
                } catch (mapError) {
                  console.error("Error creating map:", mapError);
                  setLoading(false);
                }
              }
            },
            async (error) => {
              console.error("Error getting location:", error);
              // Default to New York City if geolocation fails
              const defaultLocation = { lat: 40.7128, lng: -74.006 };
              setUserLocation(defaultLocation);

              if (mapRef.current) {
                try {
                  const { Map } = await importLibrary("maps");
                  const mapInstance = new Map(mapRef.current, {
                    center: defaultLocation,
                    zoom: 12,
                    mapTypeControl: false,
                    streetViewControl: false,
                    fullscreenControl: false,
                    styles: brightMapStyles as google.maps.MapTypeStyle[],
                    backgroundColor: "#ffffff",
                  });

                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  setMap(mapInstance as any);
                  setLoading(false);
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  fetchPlaces(
                    "restaurant",
                    defaultLocation,
                    mapInstance as any
                  );
                } catch (mapError) {
                  console.error("Error creating map:", mapError);
                  setLoading(false);
                }
              }
            }
          );
        } else {
          // Fallback to default location
          const defaultLocation = { lat: 40.7128, lng: -74.006 };
          setUserLocation(defaultLocation);

          if (mapRef.current) {
            try {
              const { Map } = await importLibrary("maps");
              const mapInstance = new Map(mapRef.current, {
                center: defaultLocation,
                zoom: 12,
                mapTypeControl: false,
                streetViewControl: false,
                fullscreenControl: false,
                styles: brightMapStyles,
                backgroundColor: "#ffffff",
              });

              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              setMap(mapInstance as any);
              setLoading(false);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              fetchPlaces("restaurant", defaultLocation, mapInstance as any);
            } catch (mapError) {
              console.error("Error creating map:", mapError);
              setLoading(false);
            }
          }
        }
      } catch (error) {
        console.error("Error loading Google Maps:", error);
        setLoading(false);
      }
    };

    initMap();

    // Cleanup: restore original console.error
    return () => {
      window.console.error = originalError;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch places from API
  const fetchPlaces = async (
    type: string,
    location: { lat: number; lng: number },
    mapInstance: MapType
  ) => {
    try {
      setLoading(true);
      const response = await fetch("/api/places", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type,
          location,
        }),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        console.error(
          "API Error:",
          errorData.error || `HTTP ${response.status}`
        );
        // Don't show alert, just log and return gracefully
        return;
      }

      const data = await response.json();

      // Check for Google API errors or missing API key
      if (
        data.status &&
        data.status !== "OK" &&
        data.status !== "ZERO_RESULTS"
      ) {
        console.error(
          "Google Places API Error:",
          data.error_message || data.status
        );
        // Don't show alert, just log and return gracefully
        return;
      }

      if (data.error) {
        console.error("API Error:", data.error);
        // Don't show alert, just log and return gracefully
        return;
      }

      // Handle case where API key is not configured (returns ZERO_RESULTS with empty array)
      if (
        data.status === "ZERO_RESULTS" ||
        (data.results && data.results.length === 0)
      ) {
        console.warn(
          "No results found. This might be due to missing API key or no places found."
        );
        setPlaces([]);
        return;
      }

      if (data.results && data.results.length > 0) {
        setPlaces(data.results);
        setIsPanelOpen(true); // Auto-open panel when results load

        // Clear existing markers
        markers.forEach((marker) => {
          if (marker && typeof marker.setMap === "function") {
            marker.setMap(null);
          }
        });
        const newMarkers: MarkerType[] = [];

        // Import Marker and core libraries
        const { Marker } = await importLibrary("marker");
        const { LatLngBounds } = await importLibrary("core");

        // Add markers for each place
        data.results.forEach((place: Place) => {
          const marker = new Marker({
            position: place.geometry.location,
            map: mapInstance,
            title: place.name,
          });

          marker.addListener("click", () => {
            handlePlaceClick(place.place_id);
          });

          newMarkers.push(marker);
        });

        setMarkers(newMarkers);

        // Adjust map bounds to show all markers
        if (newMarkers.length > 0) {
          const bounds = new LatLngBounds();
          newMarkers.forEach((marker) => {
            const position = marker.getPosition();
            if (position) {
              bounds.extend(position);
            }
          });
          mapInstance.fitBounds(bounds);
        }
      } else {
        console.warn("No results found");
      }
    } catch (error) {
      console.error("Error fetching places:", error);
      // Don't show alert, just log the error
    } finally {
      setLoading(false);
    }
  };

  // Handle filter change
  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter);
    if (map && userLocation) {
      fetchPlaces(filter, userLocation, map);
      setSelectedPlace(null);
      setIsPanelOpen(false);
    }
  };

  // Handle place click
  const handlePlaceClick = async (placeId: string) => {
    try {
      const response = await fetch("/api/place-details", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ placeId }),
      });

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ error: "Unknown error" }));
        console.error(
          "API Error:",
          errorData.error || `HTTP ${response.status}`
        );
        return;
      }

      const data = await response.json();

      // Check for Google API errors
      if (data.status && data.status !== "OK") {
        console.error(
          "Google Places API Error:",
          data.error_message || data.status
        );
        return;
      }

      if (data.error) {
        console.error("API Error:", data.error);
        return;
      }

      if (data.result) {
        setSelectedPlace(data.result);
        setIsPanelOpen(true);

        // Center map on selected place
        if (map && data.result.geometry) {
          map.setCenter(data.result.geometry.location);
          map.setZoom(16);
        }
      }
    } catch (error) {
      console.error("Error fetching place details:", error);
    }
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      {/* Search and Filter Bar */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 w-full max-w-4xl px-4">
        <div className="bg-white rounded-lg shadow-lg p-2 flex items-center gap-2">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search Google Maps"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <FilterButtons
            selectedFilter={selectedFilter}
            onFilterChange={handleFilterChange}
          />
        </div>
      </div>

      {/* Map Container */}
      <div ref={mapRef} className="w-full h-full" />

      {/* Loading Overlay */}
      {loading && (
        <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center z-20">
          <div className="bg-white rounded-lg p-4 shadow-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </div>
      )}

      {/* Results Toggle Button */}
      {places.length > 0 && !isPanelOpen && (
        <button
          onClick={() => setIsPanelOpen(true)}
          className="absolute left-4 top-20 z-20 bg-white rounded-lg shadow-lg px-4 py-2 flex items-center gap-2 hover:bg-gray-50 transition-colors"
        >
          <span>📋</span>
          <span>Show Results ({places.length})</span>
        </button>
      )}

      {/* Results Panel */}
      {places.length > 0 && (
        <ResultsPanel
          places={places}
          selectedPlace={selectedPlace}
          isOpen={isPanelOpen}
          onClose={() => {
            setIsPanelOpen(false);
            setSelectedPlace(null);
          }}
          onPlaceClick={handlePlaceClick}
        />
      )}
    </div>
  );
}
