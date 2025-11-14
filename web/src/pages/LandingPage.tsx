import { Link } from 'react-router-dom';
import { Shield, MapPin, AlertCircle, Users, Brain, Bell } from 'lucide-react';

const LandingPage = () => {
  const features = [
    {
      icon: AlertCircle,
      title: 'SOS Emergency Alert',
      description: 'One-tap panic button to instantly notify trusted contacts and authorities'
    },
    {
      icon: MapPin,
      title: 'Live Location Tracking',
      description: 'Real-time location sharing during emergencies for quick response'
    },
    {
      icon: Brain,
      title: 'AI Danger Prediction',
      description: 'Smart AI analyzes crime data to identify and warn about high-risk areas'
    },
    {
      icon: Users,
      title: 'Trusted Contacts',
      description: 'Manage emergency contacts who will be notified during incidents'
    },
    {
      icon: Bell,
      title: 'Real-time Alerts',
      description: 'Instant notifications about nearby incidents and danger zones'
    },
    {
      icon: Shield,
      title: 'Community Safety',
      description: 'Join a network of users working together for a safer community'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-teal-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-primary-500" />
              <span className="ml-2 text-2xl font-bold bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent">
                CitySafe
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-gray-700 hover:text-primary-600 font-medium"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Your Safety,{' '}
            <span className="bg-gradient-to-r from-primary-600 to-teal-600 bg-clip-text text-transparent">
              Our Priority
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            AI-powered safety platform designed to empower women with real-time alerts,
            danger zone predictions, and emergency response tools.
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/register"
              className="btn btn-primary text-lg px-8 py-3"
            >
              Get Started Free
            </Link>
            <Link
              to="/login"
              className="btn btn-outline text-lg px-8 py-3"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 mt-20 max-w-3xl mx-auto">
          <div className="text-center">
            <div className="text-4xl font-bold text-primary-600">24/7</div>
            <div className="text-gray-600 mt-2">Protection</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-teal-600">AI</div>
            <div className="text-gray-600 mt-2">Powered</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-primary-600">&lt;2s</div>
            <div className="text-gray-600 mt-2">Alert Time</div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Comprehensive Safety Features
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to stay safe and secure
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="card hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-primary-100 rounded-lg">
                      <Icon className="h-6 w-6 text-primary-600" />
                    </div>
                    <h3 className="ml-4 text-xl font-semibold text-gray-900">
                      {feature.title}
                    </h3>
                  </div>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-600 to-teal-600 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Feel Safer?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join thousands of women using CitySafe to navigate their daily lives with confidence
          </p>
          <Link
            to="/register"
            className="inline-block bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold text-lg hover:bg-gray-50 transition-colors"
          >
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <Shield className="h-6 w-6 text-primary-400" />
                <span className="ml-2 text-xl font-bold">CitySafe</span>
              </div>
              <p className="text-gray-400">
                Empowering women with AI-powered safety tools
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/login" className="hover:text-white">Login</Link></li>
                <li><Link to="/register" className="hover:text-white">Register</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Emergency</h4>
              <p className="text-gray-400">
                In case of emergency, dial 911 or your local emergency number
              </p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-center text-gray-400">
            <p>&copy; 2025 CitySafe. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
