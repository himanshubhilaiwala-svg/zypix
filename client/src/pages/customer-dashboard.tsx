import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Camera, Clock, MapPin, Star, User, MessageCircle, Heart, Bell } from 'lucide-react';
import { useAuth } from '@/components/auth/auth-provider';
import { apiRequest } from '@/lib/queryClient';

export default function CustomerDashboard() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('bookings');

  // Fetch user's bookings
  const { data: bookings, isLoading: bookingsLoading } = useQuery({
    queryKey: ['/api/bookings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/bookings');
      const data = await response.json();
      return data.bookings || [];
    },
  });

  // Fetch user's favorites
  const { data: favorites, isLoading: favoritesLoading } = useQuery({
    queryKey: ['/api/favorites'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/favorites');
      const data = await response.json();
      return data.favorites || [];
    },
  });

  // Fetch notifications
  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['/api/notifications'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/notifications');
      const data = await response.json();
      return data.notifications || [];
    },
  });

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Welcome back, {user?.firstName}!
            </h1>
            <p className="text-gray-300 mt-2">Manage your photography bookings and discover new photographers</p>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
              <Bell className="w-4 h-4 mr-2" />
              Notifications
              {notifications?.filter((n: any) => !n.isRead).length > 0 && (
                <Badge className="ml-2 bg-red-500">{notifications.filter((n: any) => !n.isRead).length}</Badge>
              )}
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Total Bookings</p>
                  <p className="text-2xl font-bold text-white">{bookings?.length || 0}</p>
                </div>
                <Calendar className="w-8 h-8 text-blue-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Active Bookings</p>
                  <p className="text-2xl font-bold text-white">
                    {bookings?.filter((b: any) => ['pending', 'accepted', 'in_progress'].includes(b.status)).length || 0}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Favorite Photographers</p>
                  <p className="text-2xl font-bold text-white">{favorites?.length || 0}</p>
                </div>
                <Heart className="w-8 h-8 text-red-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Completed Sessions</p>
                  <p className="text-2xl font-bold text-white">
                    {bookings?.filter((b: any) => b.status === 'completed').length || 0}
                  </p>
                </div>
                <Camera className="w-8 h-8 text-purple-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/10 backdrop-blur-md border-white/20">
            <TabsTrigger value="bookings" className="text-white data-[state=active]:bg-white/20">
              My Bookings
            </TabsTrigger>
            <TabsTrigger value="favorites" className="text-white data-[state=active]:bg-white/20">
              Favorite Photographers
            </TabsTrigger>
            <TabsTrigger value="notifications" className="text-white data-[state=active]:bg-white/20">
              Notifications
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">My Bookings</h2>
              <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                <Camera className="w-4 h-4 mr-2" />
                New Booking
              </Button>
            </div>

            {bookingsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              </div>
            ) : bookings?.length === 0 ? (
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardContent className="p-12 text-center">
                  <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No bookings yet</h3>
                  <p className="text-gray-300 mb-6">Start by booking your first photography session</p>
                  <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                    Book Now
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {bookings?.map((booking: any) => (
                  <Card key={booking.id} className="bg-white/10 backdrop-blur-md border-white/20">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-white mb-2">
                            {booking.type.charAt(0).toUpperCase() + booking.type.slice(1)} Photography
                          </h3>
                          <div className="flex items-center space-x-4 text-gray-300">
                            <div className="flex items-center">
                              <MapPin className="w-4 h-4 mr-1" />
                              {booking.location}
                            </div>
                            <div className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {new Date(booking.date).toLocaleDateString()}
                            </div>
                            <div className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {booking.time}
                            </div>
                          </div>
                        </div>
                        <Badge className={getStatusColor(booking.status)}>
                          {booking.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>

                      {booking.photographer && (
                        <div className="flex items-center space-x-3 mb-4 p-3 bg-white/5 rounded-lg">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <p className="text-white font-medium">
                              {booking.photographer.firstName} {booking.photographer.lastName}
                            </p>
                            <div className="flex items-center">
                              <Star className="w-4 h-4 text-yellow-400 mr-1" />
                              <span className="text-gray-300">
                                {booking.photographer.profile?.rating || '0.0'} ({booking.photographer.profile?.totalReviews || 0} reviews)
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      <p className="text-gray-300 mb-4">{booking.description}</p>

                      <div className="flex items-center justify-between">
                        <div className="text-gray-300">
                          <span className="text-sm">Budget: </span>
                          <span className="font-semibold text-white">{booking.budget}</span>
                        </div>
                        <div className="flex space-x-2">
                          {booking.status === 'accepted' && (
                            <Button size="sm" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                              <MessageCircle className="w-4 h-4 mr-2" />
                              Message
                            </Button>
                          )}
                          <Button size="sm" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Favorites Tab */}
          <TabsContent value="favorites" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Favorite Photographers</h2>
            </div>

            {favoritesLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              </div>
            ) : favorites?.length === 0 ? (
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardContent className="p-12 text-center">
                  <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No favorites yet</h3>
                  <p className="text-gray-300 mb-6">Browse photographers and add them to your favorites</p>
                  <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                    Browse Photographers
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites?.map((photographer: any) => (
                  <Card key={photographer.id} className="bg-white/10 backdrop-blur-md border-white/20">
                    <CardContent className="p-6">
                      <div className="text-center mb-4">
                        <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-3">
                          <User className="w-8 h-8 text-white" />
                        </div>
                        <h3 className="text-lg font-semibold text-white">
                          {photographer.firstName} {photographer.lastName}
                        </h3>
                        <p className="text-gray-300">{photographer.profile?.businessName}</p>
                        <div className="flex items-center justify-center mt-2">
                          <Star className="w-4 h-4 text-yellow-400 mr-1" />
                          <span className="text-gray-300">
                            {photographer.profile?.rating || '0.0'} ({photographer.profile?.totalReviews || 0})
                          </span>
                        </div>
                      </div>
                      <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                        View Profile
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Notifications</h2>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                Mark All Read
              </Button>
            </div>

            {notificationsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              </div>
            ) : notifications?.length === 0 ? (
              <Card className="bg-white/10 backdrop-blur-md border-white/20">
                <CardContent className="p-12 text-center">
                  <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No notifications</h3>
                  <p className="text-gray-300">You're all caught up!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {notifications?.map((notification: any) => (
                  <Card
                    key={notification.id}
                    className={`border-white/20 ${
                      notification.isRead ? 'bg-white/5' : 'bg-white/10'
                    } backdrop-blur-md`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-white font-medium">{notification.title}</h4>
                          <p className="text-gray-300 mt-1">{notification.message}</p>
                          <p className="text-gray-400 text-sm mt-2">
                            {new Date(notification.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!notification.isRead && (
                          <div className="w-3 h-3 bg-blue-500 rounded-full ml-4 mt-1"></div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}