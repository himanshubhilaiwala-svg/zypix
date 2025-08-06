import { Card, CardContent } from "@/components/ui/card";

export default function FeaturesSection() {
  return (
    <div className="container mx-auto px-6 mt-20">
      <div className="text-center mb-12">
        <h3 className="text-3xl font-bold mb-8 glow-text">Why Choose Zypix?</h3>
      </div>
      
      <div className="grid md:grid-cols-3 gap-8">
        <Card className="glassmorphism rounded-2xl transform hover:scale-105 transition-all">
          <CardContent className="p-6">
            <img 
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300" 
              alt="Professional photographer with camera" 
              className="rounded-xl mb-4 w-full h-48 object-cover"
            />
            <h4 className="text-xl font-bold mb-2 text-electric-blue">Verified Professionals</h4>
            <p className="text-gray-300">Only the best, verified photographers in your area</p>
          </CardContent>
        </Card>

        <Card className="glassmorphism rounded-2xl transform hover:scale-105 transition-all">
          <CardContent className="p-6">
            <img 
              src="https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300" 
              alt="Professional camera equipment setup" 
              className="rounded-xl mb-4 w-full h-48 object-cover"
            />
            <h4 className="text-xl font-bold mb-2 text-neon-purple">Latest Equipment</h4>
            <p className="text-gray-300">Professional-grade cameras and lighting equipment</p>
          </CardContent>
        </Card>

        <Card className="glassmorphism rounded-2xl transform hover:scale-105 transition-all">
          <CardContent className="p-6">
            <img 
              src="https://images.unsplash.com/photo-1542038784456-1ea8e935640e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300" 
              alt="Beautiful wedding photography portfolio" 
              className="rounded-xl mb-4 w-full h-48 object-cover"
            />
            <h4 className="text-xl font-bold mb-2 text-neon-green">Instant Delivery</h4>
            <p className="text-gray-300">Get your photos edited and delivered within hours</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
