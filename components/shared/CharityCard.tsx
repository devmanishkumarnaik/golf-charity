import Image from "next/image";
import Link from "next/link";
import { Heart, Users } from "lucide-react";

interface CharityCardProps {
  charity: {
    _id: string;
    name: string;
    description: string;
    images: string[];
    logo?: string;
    featured: boolean;
    category: string;
    totalDonationsReceived: number;
    supportersCount: number;
  };
  selected?: boolean;
  onSelect?: () => void;
  selectable?: boolean;
}

export default function CharityCard({ charity, selected, onSelect, selectable }: CharityCardProps) {
  const imageUrl = charity.images?.[0] || charity.logo || null;

  return (
    <div
      className={`group bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 ${
        selectable ? "cursor-pointer" : ""
      } ${selected ? "ring-2 ring-gold shadow-glow" : ""}`}
      onClick={selectable ? onSelect : undefined}
    >
      {/* Image */}
      <div className="relative h-44 bg-forest-100">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={charity.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-forest-700 to-forest-900">
            <Heart className="w-12 h-12 text-gold/50" />
          </div>
        )}
        {charity.featured && (
          <span className="absolute top-3 left-3 bg-gold text-forest-900 text-xs font-bold px-2 py-1 rounded-full">
            Featured
          </span>
        )}
        {selected && (
          <div className="absolute inset-0 bg-gold/20 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center">
              <Heart className="w-5 h-5 text-forest-900 fill-forest-900" />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <span className="text-xs text-gold font-semibold uppercase tracking-wider">
          {charity.category}
        </span>
        <h3 className="font-serif font-bold text-forest mt-1 mb-2 line-clamp-1">
          {charity.name}
        </h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-4">{charity.description}</p>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-500">
            <Users className="w-4 h-4" />
            <span>{charity.supportersCount} supporters</span>
          </div>
          <div className="flex items-center gap-1 text-forest font-semibold">
            <Heart className="w-4 h-4 text-red-400" />
            <span>₹{charity.totalDonationsReceived.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {!selectable && (
          <Link
            href={`/charities/${charity._id}`}
            className="mt-4 block text-center py-2 rounded-xl border border-gold/25 text-sm text-gold font-medium hover:bg-gold/10 transition-colors"
          >
            Learn More
          </Link>
        )}
      </div>
    </div>
  );
}
