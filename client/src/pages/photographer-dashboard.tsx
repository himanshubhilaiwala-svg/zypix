import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Camera, 
  Calendar, 
  DollarSign, 
  Star, 
  User, 
  MapPin, 
  Clock, 
  MessageCircle, 
  Settings,
  Plus,
  Eye,
  Image,
  Award
} from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

export default function PhotographerDashboard() {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('bookings');
  const [isOnline, setIsOnline] = useState(true);

  // Fetch photographer's bookings
  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['/api/bookings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/bookings');
      const data = await response.json();
      return data.bookings || [];
    },
  });

  // Fetch photographer's portfolio
  const { data: portfolio, isLoading: portfolioLoading } = useQuery({
    queryKey: ['/api/portfolio', user?.id],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/portfolio/${user?.id}`);
      const data = await response.json();
      return data.portfolio || [];
    },
    enabled: !!user?.id,
  });

  // Fetch photographer's reviews
  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ['/api/reviews/photographer', user?.id],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/reviews/photographer/${user?.id}`);
      const data = await response.json();
      return data.reviews || [];
    },
    enabled: !!user?.id,
  });

  // Accept booking mutation
  const acceptBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const response = await apiRequest('POST', `/api/bookings/${bookingId}/accept`, {});
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Booking Accepted',
        description: 'You have successfully accepted the booking request.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to accept booking.',
        variant: 'destructive',
      });
    },
  });

  // Update online status mutation
  const updateOnlineStatusMutation = useMutation({
    mutationFn: async (status: boolean) => {
      const response = await apiRequest('PATCH', '/api/photographers/profile', 
        { isOnline: status }
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Status Updated',
        description: `You are now ${isOnline ? 'online' : 'offline'}.`,
      });
    },
  });

  const handleOnlineStatusChange = (checked: boolean) => {
    setIsOnline(checked);
    updateOnlineStatusMutation.mutate(checked);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-500/20 text-yellow-400';
      case 'accepted': return 'bg-green-500/20 text-green-400';
      case 'in_progress': return 'bg-blue-500/20 text-blue-400';
      case 'completed': return 'bg-purple-500/20 text-purple-400';
      case 'cancelled': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  };

  const pendingBookings = bookings?.filter((b: any) => b.status === 'pending') || [];
  const activeBookings = bookings?.filter((b: any) => ['accepted', 'in_progress'].includes(b.status)) || [];
  const completedBookings = bookings?.filter((b: any) => b.status === 'completed') || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Photographer Dashboard
            </h1>
            <p className="text-gray-300 mt-2">Manage your bookings, portfolio, and grow your business</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-white">Online Status:</span>
              <Switch 
                checked={isOnline} 
                onCheckedChange={handleOnlineStatusChange}
              />
              <Badge className={isOnline ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                {isOnline ? 'Online' : 'Offline'}
              </Badge>
            </div>
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Pending Requests</p>
                  <p className="text-2xl font-bold text-white">{pendingBookings.length}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Active Bookings</p>
                  <p className="text-2xl font-bold text-white">{activeBookings.length}</p>
                </div>
                <Calendar className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Completed</p>
                  <p className="text-2xl font-bold text-white">{completedBookings.length}</p>
                </div>
                <Award className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Rating</p>
                  <div className="flex items-center">
                    <p className="text-2xl font-bold text-white mr-2">
                      {user?.profile?.rating || '0.0'}
                    </p>
                    <Star className="w-5 h-5 text-yellow-400" />
                  </div>
                  <p className="text-xs text-gray-400">
                    {user?.profile?.totalReviews || 0} reviews
                  </p>
                </div>
                <Star className="w-8 h-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/10 backdrop-blur-md border-white/20">
            <TabsTrigger value="bookings" className="text-white data-[state=active]:bg-white/20">
              Booking Requests
            </TabsTrigger>
            <TabsTrigger value="portfolio" className="text-white data-[state=active]:bg-white/20">
              Portfolio
            </TabsTrigger>
            <TabsTrigger value="reviews" className="text-white data-[state=active]:bg-white/20">
              Reviews
            </TabsTrigger>
            <TabsTrigger value="profile" className="text-white data-[state=active]:bg-white/20">
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-6">Booking Requests</h2>
              
              {/* Pending Requests */}
              {pendingBookings.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-white mb-4">Pending Requests ({pendingBookings.length})</h3>
                  <div className="grid gap-4">
                    {pendingBookings.map((booking: any) => (
                      <Card key={booking.id} className="bg-white/10 backdrop-blur-md border-white/20 border-l-4 border-l-yellow-400">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="text-lg font-semibold text-white">
                                  {booking.type.charAt(0).toUpperCase() + booking.type.slice(1)} Photography
                                </h4>
                                <Badge className="bg-yellow-500/20 text-yellow-400">
                                  URGENT - Respond Soon
                                </Badge>
                              </div>
                              
                              <div className="grid md:grid-cols-2 gap-4 mb-4">
                                <div className="flex items-center text-gray-300">
                                  <User className="w-4 h-4 mr-2" />
                                  {booking.customer?.firstName} {booking.customer?.lastName}
                                </div>
                                <div className="flex items-center text-gray-300">
                                  <MapPin className="w-4 h-4 mr-2" />
                                  {booking.location}
                                </div>
                                <div className="flex items-center text-gray-300">
                                  <Calendar className="w-4 h-4 mr-2" />
                                  {new Date(booking.date).toLocaleDateString()}
                                </div>
                                <div className="flex items-center text-gray-300">
                                  <Clock className="w-4 h-4 mr-2" />
                                  {booking.time} ({booking.duration})
                                </div>
                              </div>

                              <p className="text-gray-300 mb-4">{booking.description}</p>
                              
                              <div className="flex items-center justify-between">
                                <div className="text-gray-300">
                                  <span className="text-sm">Budget: </span>
                                  <span className="font-semibold text-white">{booking.budget}</span>
                                </div>
                                <div className="flex space-x-2">
                                  <Button 
                                    size="sm" 
                                    variant="outline" 
                                    className="border-white/20 text-white hover:bg-white/10"
                                  >
                                    <Eye className="w-4 h-4 mr-2" />
                                    View Details
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                                    onClick={() => acceptBookingMutation.mutate(booking.id)}
                                    disabled={acceptBookingMutation.isPending}
                                  >
                                    Accept Booking
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Active Bookings */}
              {activeBookings.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-xl font-semibold text-white mb-4">Active Bookings ({activeBookings.length})</h3>
                  <div className="grid gap-4">
                    {activeBookings.map((booking: any) => (
                      <Card key={booking.id} className="bg-white/10 backdrop-blur-md border-white/20 border-l-4 border-l-blue-400">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-3">
                                <h4 className="text-lg font-semibold text-white">
                                  {booking.type.charAt(0).toUpperCase() + booking.type.slice(1)} Photography
                                </h4>
                                <Badge className={getStatusColor(booking.status)}>
                                  {booking.status.replace('_', ' ').toUpperCase()}
                                </Badge>
                              </div>
                              
                              <div className="grid md:grid-cols-2 gap-4 mb-4">
                                <div className="flex items-center text-gray-300">
                                  <User className="w-4 h-4 mr-2" />
                                  {booking.customer?.firstName} {booking.customer?.lastName}
                                </div>
                                <div className="flex items-center text-gray-300">
                                  <MapPin className="w-4 h-4 mr-2" />
                                  {booking.location}
                                </div>
                                <div className="flex items-center text-gray-300">
                                  <Calendar className="w-4 h-4 mr-2" />
                                  {new Date(booking.date).toLocaleDateString()}
                                </div>
                                <div className="flex items-center text-gray-300">
                                  <Clock className="w-4 h-4 mr-2" />
                                  {booking.time} ({booking.duration})
                                </div>
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="text-gray-300">
                                  <span className="text-sm">Budget: </span>
                                  <span className="font-semibold text-white">{booking.budget}</span>
                                </div>
                                <div className="flex space-x-2">
                                  <Button size="sm" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                                    <MessageCircle className="w-4 h-4 mr-2" />
                                    Message Client
                                  </Button>
                                  {booking.status === 'accepted' && (
                                    <Button size="sm" className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                                      Start Session
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {bookingsLoading && (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
                </div>
              )}

              {!bookingsLoading && bookings?.length === 0 && (
                <Card className="bg-white/10 backdrop-blur-md border-white/20">
                  <CardContent className="p-12 text-center">
                    <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No bookings yet</h3>
                    <p className="text-gray-300 mb-6">New booking requests will appear here</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Portfolio Tab */}
          <TabsContent value="portfolio" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Portfolio</h2>
              <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Photos
              </Button>
            </div>

            {portfolioLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              </div>
            ) : portfolio?.length === 0 ? (
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardContent className="p-12 text-center">
                  <Image className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">Build your portfolio</h3>
                  <p className="text-gray-300 mb-6">Add your best work to attract more clients</p>
                  <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Upload First Photo
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {portfolio?.map((item: any) => (
                  <Card key={item.id} className="bg-white/10 backdrop-blur-md border-white/20 overflow-hidden">
                    <div className="aspect-square bg-gradient-to-br from-blue-500/20 to-purple-600/20 flex items-center justify-center">
                      <Camera className="w-12 h-12 text-white/50" />
                    </div>
                    <CardContent className="p-4">
                      <h3 className="text-white font-semibold mb-2">{item.title}</h3>
                      <p className="text-gray-300 text-sm mb-2">{item.category}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="border-white/20 text-white">
                          {item.isPublic ? 'Public' : 'Private'}
                        </Badge>
                        <Button size="sm" variant="ghost" className="text-white hover:bg-white/10">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Client Reviews</h2>
              <div className="flex items-center space-x-4">
                <div className="text-center">
                  <div className="flex items-center text-white">
                    <Star className="w-5 h-5 text-yellow-400 mr-1" />
                    <span className="text-2xl font-bold">{user?.profile?.rating || '0.0'}</span>
                  </div>
                  <p className="text-gray-300 text-sm">{user?.profile?.totalReviews || 0} reviews</p>
                </div>
              </div>
            </div>

            {reviewsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              </div>
            ) : reviews?.length === 0 ? (
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardContent className="p-12 text-center">
                  <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No reviews yet</h3>
                  <p className="text-gray-300">Complete your first booking to start receiving reviews</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {reviews?.map((review: any) => (
                  <Card key={review.id} className="bg-white/10 backdrop-blur-md border-white/20">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <h4 className="text-white font-medium">Anonymous Client</h4>
                            <p className="text-gray-300 text-sm">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-400'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-gray-300">{review.comment}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Profile Settings</h2>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                <Settings className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-gray-300 text-sm">Name</label>
                    <p className="text-white font-medium">
                      {user?.firstName} {user?.lastName}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-300 text-sm">Email</label>
                    <p className="text-white font-medium">{user?.email}</p>
                  </div>
                  <div>
                    <label className="text-gray-300 text-sm">Phone</label>
                    <p className="text-white font-medium">{user?.phone || 'Not provided'}</p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardHeader>
                  <CardTitle className="text-white">Professional Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-gray-300 text-sm">Business Name</label>
                    <p className="text-white font-medium">
                      {user?.profile?.businessName || 'Not set'}
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-300 text-sm">Specializations</label>
                    <p className="text-white font-medium">
                      {user?.profile?.specializations?.length > 0 
                        ? user.profile.specializations.join(', ')
                        : 'Not set'
                      }
                    </p>
                  </div>
                  <div>
                    <label className="text-gray-300 text-sm">Experience</label>
                    <p className="text-white font-medium">
                      {user?.profile?.experience || 'Not set'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}