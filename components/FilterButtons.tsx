interface FilterButtonsProps {
  selectedFilter: string;
  onFilterChange: (filter: string) => void;
}

const filters = [
  { id: 'restaurant', label: 'Restaurants' },
  { id: 'lodging', label: 'Hotels' },
  { id: 'tourist_attraction', label: 'Things to do' },
  { id: 'gas_station', label: 'Gas Stations' },
  { id: 'shopping_mall', label: 'Shopping' },
  { id: 'gym', label: 'Gyms' },
];

export default function FilterButtons({ selectedFilter, onFilterChange }: FilterButtonsProps) {
  return (
    <div className="flex gap-2 overflow-x-auto">
      {filters.map((filter) => (
        <button
          key={filter.id}
          onClick={() => onFilterChange(filter.id)}
          className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
            selectedFilter === filter.id
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

