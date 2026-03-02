export default function FilterBar({ active, onChange, options }) {
  return (
    <div className="flex gap-2">
      {options.map((option) => {
        const value = typeof option === 'string' ? option : option.value;
        const label = typeof option === 'string' ? option : option.label;
        
        return (
          <button
            key={value}
            onClick={() => onChange(value)}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${
              active === value
                ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/50'
                : 'bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white border border-white/20'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}