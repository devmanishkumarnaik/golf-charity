interface DrawNumbersProps {
  numbers: number[];
  userScores?: number[];
  size?: "sm" | "md" | "lg";
}

export function DrawNumbers({ numbers, userScores = [], size = "md" }: DrawNumbersProps) {
  const sizeClasses = {
    sm: "w-9 h-9 text-sm",
    md: "w-12 h-12 text-base",
    lg: "w-16 h-16 text-xl",
  };

  return (
    <div className="flex gap-2 flex-wrap">
      {numbers.map((num, idx) => {
        const isMatch = userScores.includes(num);
        return (
          <div
            key={idx}
            className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold transition-all ${
              isMatch
                ? "bg-gold text-forest-900 shadow-glow ring-2 ring-gold/50"
                : "bg-forest-700 text-white"
            }`}
          >
            {num}
          </div>
        );
      })}
    </div>
  );
}

interface DrawCardProps {
  draw: {
    _id: string;
    month: number;
    year: number;
    numbers: number[];
    status: string;
    prizePool: number;
    results?: {
      fiveMatch: string[];
      fourMatch: string[];
      threeMatch: string[];
    };
  };
  userScores?: number[];
  showResults?: boolean;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function DrawCard({ draw, userScores, showResults }: DrawCardProps) {
  const monthName = MONTHS[draw.month - 1];

  return (
    <div className="bg-white rounded-2xl shadow-card p-6 border border-gray-100 hover:shadow-card-hover transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif text-lg font-bold text-forest">{monthName} {draw.year}</h3>
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
            draw.status === "published"
              ? "bg-green-100 text-green-700"
              : draw.status === "simulated"
              ? "bg-amber-100 text-amber-700"
              : "bg-gray-100 text-gray-600"
          }`}>
            {draw.status.charAt(0).toUpperCase() + draw.status.slice(1)}
          </span>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500">Prize Pool</p>
          <p className="font-bold text-forest text-lg">
            ₹{draw.prizePool.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {draw.numbers?.length > 0 && (
        <div>
          <p className="text-xs text-gray-500 mb-3">Winning Numbers</p>
          <DrawNumbers numbers={draw.numbers} userScores={userScores} />
        </div>
      )}

      {showResults && draw.results && (
        <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-3">
          <div className="text-center">
            <p className="text-xs text-gray-500">5-Match</p>
            <p className="font-bold text-gold">{draw.results.fiveMatch?.length || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500">4-Match</p>
            <p className="font-bold text-forest">{draw.results.fourMatch?.length || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500">3-Match</p>
            <p className="font-bold text-forest">{draw.results.threeMatch?.length || 0}</p>
          </div>
        </div>
      )}
    </div>
  );
}
