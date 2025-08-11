import Link from "next/link";
import { AuthForm } from "@/app/components/auth-form";

export const metadata = {
  title: "Login | GlobalTrotters",
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Orange Header */}
      <div className="bg-gradient-to-r from-orange-400 to-orange-500 px-8 py-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <h1 className="text-white text-3xl font-bold">
            <span className="text-blue-600">Globe</span>Trotter
          </h1>
          <Link 
            href="/signup" 
            className="text-white/90 hover:text-white text-lg font-medium"
          >
            New to GlobeTrotter? Signup
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex items-start justify-between max-w-7xl mx-auto px-8 py-16">
        {/* Left Side - Form */}
        <div className="w-1/2 max-w-md">
          <h2 className="text-6xl font-bold text-teal-500 mb-16">Login</h2>
          <AuthForm mode="login" />
        </div>

        {/* Right Side - Globe Logo */}
        <div className="w-1/2 flex justify-center items-center">
          <div className="flex items-center justify-center">
            <img 
              src="public/GlobeTrotter-5.png" 
              alt="GlobeTrotter 3D Globe with Airplane and Location Pins" 
              className="w-96 h-96 object-contain drop-shadow-2xl"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
