import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Zap, Heart, Briefcase, Clock, Calendar, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Form schemas
const instantFormSchema = z.object({
  shootType: z.string().min(1, "Please select what you want to shoot"),
  location: z.string().min(1, "Location is required"),
  duration: z.string().min(1, "Please select duration"),
  datetime: z.string().min(1, "Date and time are required"),
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
});

const personalFormSchema = z.object({
  eventType: z.string().min(1, "Please select event type"),
  datetime: z.string().min(1, "Date and time are required"),
  location: z.string().min(1, "Location is required"),
  guests: z.string().min(1, "Number of guests is required"),
  requirements: z.string().min(1, "Please describe your requirements"),
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
});

const businessFormSchema = z.object({
  serviceType: z.string().min(1, "Please select service type"),
  companyName: z.string().min(1, "Company name is required"),
  projectBrief: z.string().min(1, "Project brief is required"),
  location: z.string().min(1, "Location is required"),
  budget: z.string().optional(),
  contactName: z.string().min(1, "Contact name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
});

type BookingType = 'instant' | 'personal' | 'business';

export default function BookingSection() {
  const [activeForm, setActiveForm] = useState<BookingType | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const bookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const response = await apiRequest("POST", "/api/bookings", bookingData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking Submitted Successfully!",
        description: "We'll contact you shortly with photographer details.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
      setActiveForm(null);
    },
    onError: (error: any) => {
      toast({
        title: "Booking Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const instantForm = useForm<z.infer<typeof instantFormSchema>>({
    resolver: zodResolver(instantFormSchema),
    defaultValues: {
      shootType: "",
      location: "",
      duration: "",
      datetime: "",
      name: "",
      phone: "",
    },
  });

  const personalForm = useForm<z.infer<typeof personalFormSchema>>({
    resolver: zodResolver(personalFormSchema),
    defaultValues: {
      eventType: "",
      datetime: "",
      location: "",
      guests: "",
      requirements: "",
      name: "",
      email: "",
      phone: "",
    },
  });

  const businessForm = useForm<z.infer<typeof businessFormSchema>>({
    resolver: zodResolver(businessFormSchema),
    defaultValues: {
      serviceType: "",
      companyName: "",
      projectBrief: "",
      location: "",
      budget: "",
      contactName: "",
      email: "",
      phone: "",
    },
  });

  const toggleForm = (type: BookingType) => {
    if (activeForm === type) {
      setActiveForm(null);
    } else {
      setActiveForm(type);
      setTimeout(() => {
        document.getElementById(`${type}-form`)?.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }, 100);
    }
  };

  const onInstantSubmit = (values: z.infer<typeof instantFormSchema>) => {
    bookingMutation.mutate({
      type: 'instant',
      formData: values,
    });
  };

  const onPersonalSubmit = (values: z.infer<typeof personalFormSchema>) => {
    bookingMutation.mutate({
      type: 'personal',
      formData: values,
    });
  };

  const onBusinessSubmit = (values: z.infer<typeof businessFormSchema>) => {
    bookingMutation.mutate({
      type: 'business',
      formData: values,
    });
  };

  return (
    <div className="container mx-auto px-6 max-w-6xl">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 glow-text">
          आपको किस तरह की photography service चाहिए?
        </h2>
        <p className="text-gray-400 text-lg">Choose your perfect photography experience</p>
      </div>

      {/* Booking Options */}
      <div className="grid md:grid-cols-3 gap-8 mb-12">
        {/* Instant Booking Card */}
        <Card 
          className={`glassmorphism rounded-2xl cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-electric-blue/20 animate-float ${
            activeForm === 'instant' ? 'ring-2 ring-electric-blue' : ''
          }`}
          onClick={() => toggleForm('instant')}
        >
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-electric-blue to-neon-green rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse-glow">
              <Zap className="text-2xl text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-electric-blue">Instant</h3>
            <p className="text-gray-300 mb-6">Need a photographer now? Get a verified pro at your doorstep in minutes.</p>
            <div className="flex items-center justify-center space-x-2 text-neon-green">
              <Clock className="w-4 h-4" />
              <span className="text-sm">Available 24/7</span>
            </div>
          </CardContent>
        </Card>

        {/* Personal Booking Card */}
        <Card 
          className={`glassmorphism rounded-2xl cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-neon-purple/20 animate-float ${
            activeForm === 'personal' ? 'ring-2 ring-neon-purple' : ''
          }`}
          onClick={() => toggleForm('personal')}
          style={{animationDelay: '0.5s'}}
        >
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-neon-purple to-hot-pink rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="text-2xl text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-neon-purple">Personal</h3>
            <p className="text-gray-300 mb-6">Capture life's moments. Perfect for weddings, portraits, and family events.</p>
            <div className="flex items-center justify-center space-x-2 text-hot-pink">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Plan Ahead</span>
            </div>
          </CardContent>
        </Card>

        {/* Business Booking Card */}
        <Card 
          className={`glassmorphism rounded-2xl cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-neon-green/20 animate-float ${
            activeForm === 'business' ? 'ring-2 ring-neon-green' : ''
          }`}
          onClick={() => toggleForm('business')}
          style={{animationDelay: '1s'}}
        >
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-gradient-to-r from-neon-green to-electric-blue rounded-full flex items-center justify-center mx-auto mb-6">
              <Briefcase className="text-2xl text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-neon-green">Business</h3>
            <p className="text-gray-300 mb-6">Elevate your brand. Ideal for corporate events, product shoots, and marketing.</p>
            <div className="flex items-center justify-center space-x-2 text-electric-blue">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm">Professional Grade</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Instant Booking Form */}
      {activeForm === 'instant' && (
        <Card id="instant-form" className="glassmorphism rounded-2xl neon-border mb-8 form-container active">
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold mb-6 text-electric-blue flex items-center">
              <Zap className="mr-3" />
              Instant Booking
            </h3>
            <Form {...instantForm}>
              <form onSubmit={instantForm.handleSubmit(onInstantSubmit)} className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={instantForm.control}
                  name="shootType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">आपको क्या shoot करना है?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-dark-glass border-white/20 text-white focus:border-electric-blue">
                            <SelectValue placeholder="Select shoot type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="portrait">Portrait</SelectItem>
                          <SelectItem value="product">Product Shot</SelectItem>
                          <SelectItem value="real-estate">Real Estate</SelectItem>
                          <SelectItem value="quick-event">Quick Event</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={instantForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Location</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter address" 
                          className="bg-dark-glass border-white/20 text-white focus:border-electric-blue"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={instantForm.control}
                  name="duration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">कितनी देर के लिए?</FormLabel>
                      <div className="flex space-x-4">
                        {['1 घंटा', '2 घंटे', '4 घंटे'].map((duration) => (
                          <Button
                            key={duration}
                            type="button"
                            variant="outline"
                            className={`flex-1 bg-dark-glass border-white/20 hover:border-electric-blue ${
                              field.value === duration ? 'bg-electric-blue border-electric-blue' : ''
                            }`}
                            onClick={() => {
                              field.onChange(duration);
                              setSelectedDuration(duration);
                            }}
                          >
                            {duration}
                          </Button>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={instantForm.control}
                  name="datetime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">कब?</FormLabel>
                      <FormControl>
                        <Input 
                          type="datetime-local" 
                          className="bg-dark-glass border-white/20 text-white focus:border-electric-blue"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={instantForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">आपका नाम</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Your name" 
                          className="bg-dark-glass border-white/20 text-white focus:border-electric-blue"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={instantForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Phone Number</FormLabel>
                      <FormControl>
                        <Input 
                          type="tel" 
                          placeholder="Your phone" 
                          className="bg-dark-glass border-white/20 text-white focus:border-electric-blue"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2">
                  <Button 
                    type="submit" 
                    disabled={bookingMutation.isPending}
                    className="w-full py-4 bg-gradient-to-r from-electric-blue to-neon-green hover:shadow-lg hover:shadow-electric-blue/25 transform hover:scale-105 transition-all text-lg font-semibold"
                  >
                    {bookingMutation.isPending ? "Submitting..." : "Find a Photographer Now"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Personal Booking Form */}
      {activeForm === 'personal' && (
        <Card id="personal-form" className="glassmorphism rounded-2xl neon-border mb-8 form-container active">
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold mb-6 text-neon-purple flex items-center">
              <Heart className="mr-3" />
              Plan a Personal Shoot
            </h3>
            <Form {...personalForm}>
              <form onSubmit={personalForm.handleSubmit(onPersonalSubmit)} className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={personalForm.control}
                  name="eventType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Event का प्रकार</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-dark-glass border-white/20 text-white focus:border-neon-purple">
                            <SelectValue placeholder="Select event type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="pre-wedding">Pre-Wedding</SelectItem>
                          <SelectItem value="birthday">Birthday Party</SelectItem>
                          <SelectItem value="family-function">Family Function</SelectItem>
                          <SelectItem value="maternity">Maternity Shoot</SelectItem>
                          <SelectItem value="portfolio">Personal Portfolio</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={personalForm.control}
                  name="datetime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Event की तारीख और समय</FormLabel>
                      <FormControl>
                        <Input 
                          type="datetime-local" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-purple"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={personalForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Location</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Event address" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-purple"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={personalForm.control}
                  name="guests"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">अनुमानित मेहमान</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="Number of guests" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-purple"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2">
                  <FormField
                    control={personalForm.control}
                    name="requirements"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-300">आपकी जरूरत</FormLabel>
                        <FormControl>
                          <Textarea 
                            rows={4}
                            placeholder="Specific requirements (e.g., candid shots, traditional photography, etc.)" 
                            className="bg-dark-glass border-white/20 text-white focus:border-neon-purple resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={personalForm.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">आपका नाम</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Your name" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-purple"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={personalForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Email Address</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="Your email" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-purple"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={personalForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Phone Number</FormLabel>
                      <FormControl>
                        <Input 
                          type="tel" 
                          placeholder="Your phone" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-purple"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2">
                  <Button 
                    type="submit" 
                    disabled={bookingMutation.isPending}
                    className="w-full py-4 bg-gradient-to-r from-neon-purple to-hot-pink hover:shadow-lg hover:shadow-neon-purple/25 transform hover:scale-105 transition-all text-lg font-semibold"
                  >
                    {bookingMutation.isPending ? "Submitting..." : "Request a Quote"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Business Booking Form */}
      {activeForm === 'business' && (
        <Card id="business-form" className="glassmorphism rounded-2xl neon-border mb-8 form-container active">
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold mb-6 text-neon-green flex items-center">
              <Briefcase className="mr-3" />
              Book for Your Business
            </h3>
            <Form {...businessForm}>
              <form onSubmit={businessForm.handleSubmit(onBusinessSubmit)} className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={businessForm.control}
                  name="serviceType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Service का प्रकार</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-dark-glass border-white/20 text-white focus:border-neon-green">
                            <SelectValue placeholder="Select service type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="corporate-headshots">Corporate Headshots</SelectItem>
                          <SelectItem value="product-photography">Product Photography</SelectItem>
                          <SelectItem value="ecommerce-shoot">E-commerce Shoot</SelectItem>
                          <SelectItem value="office-interior">Office/Interior Shoot</SelectItem>
                          <SelectItem value="company-event">Company Event</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={businessForm.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Company का नाम</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Company name" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-green"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2">
                  <FormField
                    control={businessForm.control}
                    name="projectBrief"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-300">Project की जानकारी</FormLabel>
                        <FormControl>
                          <Textarea 
                            rows={4}
                            placeholder="Project brief, brand guidelines, and expectations" 
                            className="bg-dark-glass border-white/20 text-white focus:border-neon-green resize-none"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={businessForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Shoot की Location(s)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Shoot locations" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-green"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={businessForm.control}
                  name="budget"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">अनुमानित Budget (Optional)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-dark-glass border-white/20 text-white focus:border-neon-green">
                            <SelectValue placeholder="Select budget range" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="below-10k">Below ₹10,000</SelectItem>
                          <SelectItem value="10k-25k">₹10,000 - ₹25,000</SelectItem>
                          <SelectItem value="25k-50k">₹25,000 - ₹50,000</SelectItem>
                          <SelectItem value="50k-plus">₹50,000+</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={businessForm.control}
                  name="contactName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Contact Person का नाम</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Contact person name" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-green"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={businessForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Official Email</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="Business email" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-green"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={businessForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-gray-300">Phone Number</FormLabel>
                      <FormControl>
                        <Input 
                          type="tel" 
                          placeholder="Business phone" 
                          className="bg-dark-glass border-white/20 text-white focus:border-neon-green"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="md:col-span-2">
                  <Button 
                    type="submit" 
                    disabled={bookingMutation.isPending}
                    className="w-full py-4 bg-gradient-to-r from-neon-green to-electric-blue hover:shadow-lg hover:shadow-neon-green/25 transform hover:scale-105 transition-all text-lg font-semibold"
                  >
                    {bookingMutation.isPending ? "Submitting..." : "Get a Business Proposal"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
