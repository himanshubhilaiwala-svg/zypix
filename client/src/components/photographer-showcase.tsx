import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Camera, MapPin, Award, Users, Clock } from 'lucide-react';

interface Photographer {
  id: string;
  name: string;
  specializations: string[];
  location: string;
  rating: number;
  reviewCount: number;
  completedSessions: number;
  yearsExperience: number;
  hourlyRate: string;
  responseTime: string;
  awards: string[];
  bio: string;
  availability: 'available' | 'busy' | 'offline';
}

const featuredPhotographers: Photographer[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    specializations: ['Wedding', 'Portrait', 'Event'],
    location: 'Manhattan, NYC',
    rating: 4.9,
    reviewCount: 127,
    completedSessions: 245,
    yearsExperience: 8,
    hourlyRate: '$150-250',
    responseTime: 'Within 2 hours',
    awards: ['Wedding Photographer of the Year 2023', 'NYC Portrait Excellence Award'],
    bio: 'Passionate wedding and portrait photographer with over 8 years of experience capturing life\'s most precious moments.',
    availability: 'available'
  },
  {
    id: '2',
    name: 'Mike Chen',
    specializations: ['Business', 'Corporate', 'Product'],
    location: 'Financial District, NYC',
    rating: 4.8,
    reviewCount: 89,
    completedSessions: 156,
    yearsExperience: 6,
    hourlyRate: '$200-350',
    responseTime: 'Within 1 hour',
    awards: ['Best Corporate Photographer 2023', 'Business Excellence Award'],
    bio: 'Specialized in corporate and business photography, helping brands tell their story through compelling visuals.',
    availability: 'available'
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    specializations: ['Fashion', 'Portrait', 'Street'],
    location: 'Brooklyn, NYC',
    rating: 4.9,
    reviewCount: 203,
    completedSessions: 312,
    yearsExperience: 10,
    hourlyRate: '$180-300',
    responseTime: 'Within 3 hours',
    awards: ['Fashion Photography Excellence', 'NYC Street Photography Award'],
    bio: 'Creative fashion and street photographer known for capturing authentic emotions and urban aesthetics.',
    availability: 'busy'
  },
  {
    id: '4',
    name: 'David Kim',
    specializations: ['Product', 'Commercial', 'Food'],
    location: 'SoHo, NYC',
    rating: 4.7,
    reviewCount: 64,
    completedSessions: 98,
    yearsExperience: 5,
    hourlyRate: '$120-200',
    responseTime: 'Within 4 hours',
    awards: ['Commercial Photography Rising Star'],
    bio: 'Emerging talent in commercial and product photography with a focus on creative lighting and composition.',
    availability: 'available'
  },
  {
    id: '5',
    name: 'Lisa Wang',
    specializations: ['Event', 'Corporate', 'Social'],
    location: 'Midtown, NYC',
    rating: 4.8,
    reviewCount: 145,
    completedSessions: 189,
    yearsExperience: 7,
    hourlyRate: '$160-280',
    responseTime: 'Within 2 hours',
    awards: ['Event Photography Excellence', 'Corporate Events Specialist'],
    bio: 'Expert event photographer specializing in corporate functions and social gatherings with professional coverage.',
    availability: 'available'
  },
  {
    id: '6',
    name: 'James Miller',
    specializations: ['Architectural', 'Real Estate', 'Interior'],
    location: 'Upper East Side, NYC',
    rating: 4.6,
    reviewCount: 78,
    completedSessions: 134,
    yearsExperience: 9,
    hourlyRate: '$140-220',
    responseTime: 'Within 6 hours',
    awards: ['Architectural Photography Award'],
    bio: 'Specialized architectural photographer with expertise in real estate and interior design photography.',
    availability: 'available'
  }
];

const getAvailabilityColor = (availability: string) => {
  switch (availability) {
    case 'available': return 'bg-green-500/20 text-green-400';
    case 'busy': return 'bg-yellow-500/20 text-yellow-400';
    case 'offline': return 'bg-red-500/20 text-red-400';
    default: return 'bg-gray-500/20 text-gray-400';
  }
};

const getAvailabilityText = (availability: string) => {
  switch (availability) {
    case 'available': return 'Available Now';
    case 'busy': return 'Busy';
    case 'offline': return 'Offline';
    default: return 'Unknown';
  }
};

export default function PhotographerShowcase() {
  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">
            Featured <span className="text-blue-400">Professional</span> Photographers
          </h2>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Connect with our top-rated photographers who specialize in various photography styles and services.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredPhotographers.map((photographer) => (
            <Card 
              key={photographer.id} 
              className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105"
            >
              <CardContent className="p-6">
                {/* Header with Avatar and Status */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold text-xl">
                        {photographer.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white">{photographer.name}</h3>
                      <div className="flex items-center text-gray-300 text-sm">
                        <MapPin className="w-4 h-4 mr-1" />
                        {photographer.location}
                      </div>
                    </div>
                  </div>
                  <Badge className={getAvailabilityColor(photographer.availability)}>
                    {getAvailabilityText(photographer.availability)}
                  </Badge>
                </div>

                {/* Rating and Stats */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <Star className="w-5 h-5 text-yellow-400 mr-1" />
                    <span className="text-white font-semibold">{photographer.rating}</span>
                    <span className="text-gray-400 ml-1">({photographer.reviewCount} reviews)</span>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-semibold">{photographer.hourlyRate}/hr</div>
                    <div className="text-gray-400 text-sm">{photographer.yearsExperience} years exp.</div>
                  </div>
                </div>

                {/* Specializations */}
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {photographer.specializations.map((spec) => (
                      <Badge
                        key={spec}
                        variant="outline"
                        className="border-blue-400/30 text-blue-300 bg-blue-500/10"
                      >
                        {spec}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Bio */}
                <p className="text-gray-300 text-sm mb-4 line-clamp-3">
                  {photographer.bio}
                </p>

                {/* Key Stats */}
                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div className="flex items-center text-gray-300">
                    <Camera className="w-4 h-4 mr-2 text-blue-400" />
                    {photographer.completedSessions} sessions
                  </div>
                  <div className="flex items-center text-gray-300">
                    <Clock className="w-4 h-4 mr-2 text-green-400" />
                    {photographer.responseTime}
                  </div>
                </div>

                {/* Awards */}
                {photographer.awards.length > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center mb-2">
                      <Award className="w-4 h-4 text-yellow-400 mr-2" />
                      <span className="text-white text-sm font-medium">Awards</span>
                    </div>
                    <div className="text-gray-300 text-xs">
                      {photographer.awards[0]}
                      {photographer.awards.length > 1 && (
                        <span className="text-gray-400"> +{photographer.awards.length - 1} more</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <Button 
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                    disabled={photographer.availability === 'offline'}
                  >
                    {photographer.availability === 'available' ? 'Book Now' : 'View Profile'}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    <Users className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <Card className="bg-gradient-to-r from-blue-500/20 to-purple-600/20 backdrop-blur-md border-blue-400/30 p-8 max-w-2xl mx-auto">
            <h3 className="text-2xl font-bold text-white mb-4">
              Looking for a Specific Photography Style?
            </h3>
            <p className="text-gray-300 mb-6">
              Browse our complete directory of professional photographers or let us match you 
              with the perfect photographer for your needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                <Camera className="w-4 h-4 mr-2" />
                Browse All Photographers
              </Button>
              <Button 
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
              >
                Get Matched Automatically
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}