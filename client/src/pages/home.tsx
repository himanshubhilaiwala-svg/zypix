import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Camera, Star, Zap, Shield, Award, Users, MapPin, Calendar, Clock } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { Link, useLocation } from 'wouter';
import LocationMap from '@/components/map/location-map';
import PhotoGallery from '@/components/photo-gallery';
import PhotographerShowcase from '@/components/photographer-showcase';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Sample photographers data for the map
  const samplePhotographers = [
    {
      id: '1',
      name: 'Sarah Johnson',
      lat: 40.7580,
      lng: -73.9855,
      rating: 4.9,
      specializations: ['Wedding', 'Portrait', 'Event']
    },
    {
      id: '2', 
      name: 'Mike Chen',
      lat: 40.7505,
      lng: -73.9934,
      rating: 4.8,
      specializations: ['Business', 'Corporate', 'Product']
    },
    {
      id: '3',
      name: 'Emily Rodriguez',
      lat: 40.7614,
      lng: -73.9776,
      rating: 4.9,
      specializations: ['Fashion', 'Portrait', 'Street']
    }
  ];

  const handleGetStarted = () => {
    if (isAuthenticated) {
      setLocation('/dashboard');
    } else {
      setLocation('/auth');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Neural network background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-4 -left-4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute -bottom-8 -right-4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-pulse"></div>
      </div>

      {/* Neural network lines */}
      <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
        <defs>
          <linearGradient id="line-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#3b82f6', stopOpacity: 0.1 }} />
            <stop offset="100%" style={{ stopColor: '#8b5cf6', stopOpacity: 0.1 }} />
          </linearGradient>
        </defs>
        {Array.from({ length: 50 }).map((_, i) => (
          <line
            key={i}
            x1={Math.random() * 100 + '%'}
            y1={Math.random() * 100 + '%'}
            x2={Math.random() * 100 + '%'}
            y2={Math.random() * 100 + '%'}
            stroke="url(#line-gradient)"
            strokeWidth="1"
            opacity="0.3"
          >
            <animate
              attributeName="opacity"
              values="0.1;0.5;0.1"
              dur={`${Math.random() * 4 + 2}s`}
              repeatCount="indefinite"
            />
          </line>
        ))}
      </svg>

      <div className="relative z-10">
        {/* Navigation */}
        <nav className="p-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Camera className="w-8 h-8 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">
                Zy<span className="text-blue-400">pix</span>
              </h1>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#services" className="text-gray-300 hover:text-white transition-colors">Services</a>
              <a href="#gallery" className="text-gray-300 hover:text-white transition-colors">Gallery</a>
              <a href="#photographers" className="text-gray-300 hover:text-white transition-colors">Photographers</a>
              <a href="#map" className="text-gray-300 hover:text-white transition-colors">Find Nearby</a>
              <a href="#about" className="text-gray-300 hover:text-white transition-colors">About</a>
            </div>
            <div className="flex items-center space-x-4">
              {!isAuthenticated ? (
                <>
                  <Link href="/auth">
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                      Sign In
                    </Button>
                  </Link>
                  <Button 
                    onClick={handleGetStarted}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    Get Started
                  </Button>
                </>
              ) : (
                <Link href="/dashboard">
                  <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                    Dashboard
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <div className="mb-8">
              <h1 className="text-6xl font-bold text-white mb-6 leading-tight">
                Professional Photography
                <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
                  On Demand
                </span>
              </h1>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Connect with skilled photographers instantly. From portraits to events, 
                get stunning photos delivered with professional quality and lightning speed.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Button 
                size="lg" 
                onClick={handleGetStarted}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-lg px-8 py-4"
              >
                <Zap className="w-5 h-5 mr-2" />
                Book Instantly
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-white/20 text-white hover:bg-white/10 text-lg px-8 py-4"
                onClick={() => document.getElementById('photographers')?.scrollIntoView({ behavior: 'smooth' })}
              >
                <Users className="w-5 h-5 mr-2" />
                Browse Photographers
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-md mx-auto">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">500+</div>
                <div className="text-gray-400 text-sm">Professional Photographers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">25k+</div>
                <div className="text-gray-400 text-sm">Photos Delivered</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">4.9★</div>
                <div className="text-gray-400 text-sm">Average Rating</div>
              </div>
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section id="services" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-white mb-4">
                Choose Your <span className="text-blue-400">Photography Style</span>
              </h2>
              <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                From instant captures to professional business shoots, we've got every photography need covered with expert photographers.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                    <Zap className="w-8 h-8 text-red-400" />
                  </div>
                  <CardTitle className="text-white text-xl">Instant Photography</CardTitle>
                  <CardDescription className="text-gray-300">
                    Need photos right now? Get a photographer to your location within 30 minutes for emergency shoots.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-gray-300 text-sm mb-4">
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Emergency photo shoots
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Last-minute event coverage
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Quick portrait sessions
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Urgent business photos
                    </li>
                  </ul>
                  <Button 
                    className="w-full bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700"
                    onClick={handleGetStarted}
                  >
                    Book Instant Session
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-blue-400" />
                  </div>
                  <CardTitle className="text-white text-xl">Personal Events</CardTitle>
                  <CardDescription className="text-gray-300">
                    Capture your special moments with professional personal photography for life's important occasions.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-gray-300 text-sm mb-4">
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Wedding ceremonies
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Family portrait sessions
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Birthday celebrations
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Graduation photos
                    </li>
                  </ul>
                  <Button 
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
                    onClick={handleGetStarted}
                  >
                    Plan Personal Session
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 rounded-full bg-purple-500/20 flex items-center justify-center mx-auto mb-4">
                    <Camera className="w-8 h-8 text-purple-400" />
                  </div>
                  <CardTitle className="text-white text-xl">Business Photography</CardTitle>
                  <CardDescription className="text-gray-300">
                    Professional corporate photography services for your business needs and marketing materials.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-gray-300 text-sm mb-4">
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Corporate event coverage
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Product photography
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Professional headshots
                    </li>
                    <li className="flex items-center">
                      <Star className="w-4 h-4 mr-2 text-yellow-400" />
                      Marketing campaigns
                    </li>
                  </ul>
                  <Button 
                    className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700"
                    onClick={handleGetStarted}
                  >
                    Schedule Business Shoot
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Photo Gallery Section */}
        <div id="gallery">
          <PhotoGallery />
        </div>

        {/* Photographer Showcase Section */}
        <div id="photographers">
          <PhotographerShowcase />
        </div>

        {/* Map Section */}
        <section id="map" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-white mb-4">
                Find <span className="text-blue-400">Photographers</span> Near You
              </h2>
              <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                Discover talented photographers in your area using our interactive map. 
                See ratings, specializations, and availability at a glance with real-time location tracking.
              </p>
            </div>

            <Card className="bg-white/10 backdrop-blur-md border-white/20 p-6">
              <LocationMap 
                photographers={samplePhotographers}
                height="500px"
                onLocationSelect={(lat, lng) => {
                  console.log('Selected location:', lat, lng);
                }}
              />
            </Card>

            <div className="mt-8 text-center">
              <Button 
                onClick={handleGetStarted}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              >
                <MapPin className="w-4 h-4 mr-2" />
                Book a Nearby Photographer
              </Button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="about" className="py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-white mb-4">
                Why Choose <span className="text-blue-400">Zypix</span> Photography?
              </h2>
              <p className="text-gray-300 text-lg">
                Experience the future of professional photography booking with our advanced platform.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">Verified Professional Photographers</h3>
                <p className="text-gray-300">
                  All photographers are thoroughly vetted, portfolio-verified, and insured for your complete peace of mind and quality assurance.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-6">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">Lightning Fast Booking</h3>
                <p className="text-gray-300">
                  Book instantly and get matched with available photographers in your area within minutes using our smart location-based system.
                </p>
              </div>

              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-6">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-4">Quality Guaranteed Results</h3>
                <p className="text-gray-300">
                  Professional-grade photos delivered fast, with satisfaction guarantee, unlimited revisions, and award-winning photographers.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <Card className="bg-gradient-to-r from-blue-500/20 to-purple-600/20 backdrop-blur-md border-blue-400/30 p-12">
              <h2 className="text-4xl font-bold text-white mb-6">
                Ready to Capture Your Perfect Photography Moment?
              </h2>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
                Join thousands of satisfied customers who trust Zypix for their photography needs. 
                Professional quality, lightning fast service, guaranteed satisfaction with every photo session.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  size="lg" 
                  onClick={handleGetStarted}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-lg px-8 py-4"
                >
                  <Camera className="w-5 h-5 mr-2" />
                  Start Your Photography Journey
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white/20 text-white hover:bg-white/10 text-lg px-8 py-4"
                  onClick={() => document.getElementById('map')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  <MapPin className="w-5 h-5 mr-2" />
                  Explore Photographers
                </Button>
              </div>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 px-4 border-t border-white/10">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-center space-x-2 mb-8">
              <Camera className="w-8 h-8 text-blue-400" />
              <h1 className="text-2xl font-bold text-white">
                Zy<span className="text-blue-400">pix</span>
              </h1>
            </div>
            <div className="grid md:grid-cols-4 gap-8 mb-8">
              <div>
                <h3 className="text-white font-semibold mb-4">Photography Services</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Instant Photography</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Personal Events</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Business Photography</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Portrait Sessions</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">For Photographers</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Join as Professional Photographer</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Photographer Resources</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Equipment Guidelines</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Success Stories</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">Support</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Photography Safety Guidelines</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Quality Standards</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-semibold mb-4">Company</h3>
                <ul className="space-y-2 text-gray-400">
                  <li><a href="#" className="hover:text-white transition-colors">About Zypix</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Press</a></li>
                  <li><a href="#" className="hover:text-white transition-colors">Photography Blog</a></li>
                </ul>
              </div>
            </div>
            <div className="text-center pt-8 border-t border-white/10">
              <p className="text-gray-400 mb-4">
                Professional photography on demand. Capture every moment with style and expertise.
              </p>
              <div className="flex justify-center space-x-8 mb-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Terms of Service</a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Cookie Policy</a>
              </div>
              <p className="text-gray-500 text-sm">
                © 2024 Zypix Photography Platform. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
