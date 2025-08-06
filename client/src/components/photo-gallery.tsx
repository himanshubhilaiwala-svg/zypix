import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Camera, Star, Heart, Eye, User, MapPin } from 'lucide-react';

interface PhotoItem {
  id: string;
  title: string;
  photographer: string;
  location: string;
  category: string;
  rating: number;
  likes: number;
  views: number;
  description: string;
  tags: string[];
}

const samplePhotos: PhotoItem[] = [
  {
    id: '1',
    title: 'Golden Hour Wedding',
    photographer: 'Sarah Johnson',
    location: 'Central Park, NYC',
    category: 'Wedding',
    rating: 4.9,
    likes: 247,
    views: 1850,
    description: 'Romantic golden hour wedding ceremony captured with natural lighting',
    tags: ['Wedding', 'Golden Hour', 'Outdoor', 'Romance']
  },
  {
    id: '2',
    title: 'Corporate Headshots',
    photographer: 'Mike Chen',
    location: 'Manhattan Studio',
    category: 'Business',
    rating: 4.8,
    likes: 156,
    views: 980,
    description: 'Professional corporate headshots with modern lighting techniques',
    tags: ['Business', 'Portrait', 'Professional', 'Studio']
  },
  {
    id: '3',
    title: 'Family Portrait Session',
    photographer: 'Emily Rodriguez',
    location: 'Brooklyn Bridge',
    category: 'Family',
    rating: 4.9,
    likes: 312,
    views: 2150,
    description: 'Candid family moments captured against iconic NYC backdrop',
    tags: ['Family', 'Portrait', 'Outdoor', 'Candid']
  },
  {
    id: '4',
    title: 'Product Photography',
    photographer: 'David Kim',
    location: 'SoHo Studio',
    category: 'Commercial',
    rating: 4.7,
    likes: 189,
    views: 1240,
    description: 'High-end product photography with creative lighting and composition',
    tags: ['Product', 'Commercial', 'Studio', 'Creative']
  },
  {
    id: '5',
    title: 'Street Fashion',
    photographer: 'Lisa Wang',
    location: 'Times Square',
    category: 'Fashion',
    rating: 4.8,
    likes: 428,
    views: 3200,
    description: 'Urban fashion photography capturing the energy of NYC streets',
    tags: ['Fashion', 'Street', 'Urban', 'Style']
  },
  {
    id: '6',
    title: 'Event Coverage',
    photographer: 'James Miller',
    location: 'Rooftop Venue',
    category: 'Event',
    rating: 4.6,
    likes: 203,
    views: 1680,
    description: 'Corporate event coverage with comprehensive documentation',
    tags: ['Event', 'Corporate', 'Coverage', 'Professional']
  },
  {
    id: '7',
    title: 'Maternity Session',
    photographer: 'Anna Thompson',
    location: 'Prospect Park',
    category: 'Maternity',
    rating: 4.9,
    likes: 276,
    views: 1920,
    description: 'Beautiful maternity session in natural outdoor setting',
    tags: ['Maternity', 'Outdoor', 'Natural', 'Portrait']
  },
  {
    id: '8',
    title: 'Architectural Photography',
    photographer: 'Robert Lee',
    location: 'Financial District',
    category: 'Architecture',
    rating: 4.7,
    likes: 145,
    views: 890,
    description: 'Modern architectural photography showcasing urban design',
    tags: ['Architecture', 'Urban', 'Modern', 'Design']
  },
  {
    id: '9',
    title: 'Food Photography',
    photographer: 'Maria Garcia',
    location: 'Restaurant Kitchen',
    category: 'Food',
    rating: 4.8,
    likes: 367,
    views: 2840,
    description: 'Gourmet food photography with artistic presentation',
    tags: ['Food', 'Culinary', 'Restaurant', 'Artistic']
  }
];

const categories = ['All', 'Wedding', 'Business', 'Family', 'Fashion', 'Event', 'Food', 'Architecture'];

export default function PhotoGallery() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [hoveredPhoto, setHoveredPhoto] = useState<string | null>(null);

  const filteredPhotos = selectedCategory === 'All' 
    ? samplePhotos 
    : samplePhotos.filter(photo => photo.category === selectedCategory);

  return (
    <section className="py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">
            Featured <span className="text-blue-400">Photography</span> Work
          </h2>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Explore stunning work from our talented photographers across various categories and styles.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              className={
                selectedCategory === category
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  : "border-white/20 text-white hover:bg-white/10"
              }
            >
              {category}
            </Button>
          ))}
        </div>

        {/* Photo Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPhotos.map((photo) => (
            <Card
              key={photo.id}
              className="bg-white/10 backdrop-blur-md border-white/20 overflow-hidden hover:bg-white/15 transition-all duration-300 group cursor-pointer"
              onMouseEnter={() => setHoveredPhoto(photo.id)}
              onMouseLeave={() => setHoveredPhoto(null)}
            >
              {/* Photo Placeholder */}
              <div className="relative aspect-[4/3] bg-gradient-to-br from-blue-500/20 to-purple-600/20 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Camera className="w-16 h-16 text-white/30 group-hover:scale-110 transition-transform duration-300" />
                </div>
                
                {/* Overlay on hover */}
                {hoveredPhoto === photo.id && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center space-x-4 transition-all duration-300">
                    <Button size="sm" className="bg-white/20 hover:bg-white/30 backdrop-blur-sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Button>
                    <Button size="sm" variant="outline" className="border-white/20 text-white hover:bg-white/10 backdrop-blur-sm">
                      <Heart className="w-4 h-4 mr-2" />
                      Like
                    </Button>
                  </div>
                )}

                {/* Category Badge */}
                <Badge className="absolute top-3 left-3 bg-gradient-to-r from-blue-500 to-purple-600">
                  {photo.category}
                </Badge>

                {/* Stats */}
                <div className="absolute bottom-3 right-3 flex space-x-2">
                  <div className="bg-black/50 backdrop-blur-sm rounded-full px-2 py-1 flex items-center">
                    <Heart className="w-3 h-3 text-red-400 mr-1" />
                    <span className="text-white text-xs">{photo.likes}</span>
                  </div>
                  <div className="bg-black/50 backdrop-blur-sm rounded-full px-2 py-1 flex items-center">
                    <Eye className="w-3 h-3 text-blue-400 mr-1" />
                    <span className="text-white text-xs">{photo.views}</span>
                  </div>
                </div>
              </div>

              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1">{photo.title}</h3>
                    <div className="flex items-center text-gray-300 text-sm mb-2">
                      <User className="w-4 h-4 mr-1" />
                      {photo.photographer}
                    </div>
                    <div className="flex items-center text-gray-400 text-sm">
                      <MapPin className="w-4 h-4 mr-1" />
                      {photo.location}
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Star className="w-4 h-4 text-yellow-400 mr-1" />
                    <span className="text-white font-medium">{photo.rating}</span>
                  </div>
                </div>

                <p className="text-gray-300 text-sm mb-4">{photo.description}</p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {photo.tags.slice(0, 3).map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className="border-white/20 text-white text-xs"
                    >
                      {tag}
                    </Badge>
                  ))}
                  {photo.tags.length > 3 && (
                    <Badge
                      variant="outline"
                      className="border-white/20 text-gray-400 text-xs"
                    >
                      +{photo.tags.length - 3}
                    </Badge>
                  )}
                </div>

                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    Book Photographer
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-white/20 text-white hover:bg-white/10"
                  >
                    <Heart className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More Button */}
        <div className="text-center mt-12">
          <Button
            size="lg"
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10"
          >
            <Camera className="w-5 h-5 mr-2" />
            View More Photography
          </Button>
        </div>
      </div>
    </section>
  );
}