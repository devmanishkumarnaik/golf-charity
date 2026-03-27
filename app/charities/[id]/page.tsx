import { notFound } from "next/navigation";
import connectMongo from "@/lib/mongodb";
import Charity from "@/models/Charity";
import Image from "next/image";
import Link from "next/link";
import { Globe, Calendar, ArrowLeft, Heart } from "lucide-react";

interface Props {
  params: Promise<{ id: string }>;
}

async function getCharity(id: string) {
  try {
    await connectMongo();
    const charity = await Charity.findById(id).lean();
    if (!charity) return null;
    // Fully serialize to plain JSON (removes Date/ObjectId toJSON methods)
    return JSON.parse(JSON.stringify(charity));
  } catch {
    return null;
  }
}

export default async function CharityDetailPage({ params }: Props) {
  const { id } = await params;
  const charity = await getCharity(id) as {
    _id: string;
    name: string;
    description: string;
    images: string[];
    website?: string;
    events?: { title: string; date?: string }[];
    featured: boolean;
  } | null;

  if (!charity) notFound();

  return (
    <div className="min-h-screen" style={{backgroundColor:"#080E0B"}}>
      {/* Hero */}
      <div className="relative h-72 md:h-96 bg-[#1C3D2E]">
        {charity.images?.[0] ? (
          <Image
            src={charity.images[0]}
            alt={charity.name}
            fill
            className="object-cover opacity-60"
            priority
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-8 max-w-4xl mx-auto">
          <Link
            href="/charities"
            className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Charities
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl md:text-4xl font-bold text-white font-[var(--font-playfair)]">
              {charity.name}
            </h1>
            {charity.featured && (
              <span className="bg-[#B8963E] text-white text-xs px-3 py-1 rounded-full font-medium">
                Featured
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="md:col-span-2 space-y-8">
            <div className="card p-6">
              <h2 className="text-lg font-semibold mb-3" style={{color:"#EEF3F0"}}>About</h2>
              <p className="leading-relaxed" style={{color:"#9DBBAE"}}>{charity.description}</p>
            </div>

            {charity.events && charity.events.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{color:"#EEF3F0"}}>
                  <Calendar className="w-5 h-5 text-gold" />
                  Events
                </h2>
                <ul className="space-y-3">
                  {charity.events.map((event, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-2 h-2 bg-gold rounded-full mt-2 flex-shrink-0" />
                      <span style={{color:"#9DBBAE"}}>{event.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="card p-6">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{backgroundColor:"rgba(28,61,46,0.4)"}}>
                <Heart className="w-6 h-6 text-gold" />
              </div>
              <h3 className="font-semibold mb-2" style={{color:"#EEF3F0"}}>Support {charity.name}</h3>
              <p className="text-sm mb-4" style={{color:"#7A9488"}}>
                Subscribe to Golf Charity and allocate a portion of your subscription fee to this charity.
              </p>
              <Link
                href="/subscribe"
                className="block w-full text-center bg-[#1C3D2E] text-white py-2.5 rounded-xl text-sm font-medium hover:bg-[#1C3D2E]/90 transition-colors"
              >
                Subscribe Now
              </Link>
            </div>

            {charity.website && (
              <div className="card p-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2" style={{color:"#EEF3F0"}}>
                  <Globe className="w-4 h-4 text-gold" /> Website
                </h3>
                <a
                  href={charity.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#B8963E] hover:underline text-sm break-all"
                >
                  {charity.website}
                </a>
              </div>
            )}

            <div className="rounded-2xl p-5" style={{backgroundColor:"rgba(28,61,46,0.2)"}}>
              <p className="text-xs text-gray-500 leading-relaxed">
                Minimum 10% of every subscription fee goes directly to your chosen charity. You can adjust your contribution percentage any time from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
