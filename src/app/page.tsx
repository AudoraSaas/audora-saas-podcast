import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const user = await currentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Audora
          </h1>
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
            AI-Powered Podcast Assistant
          </p>
          <p className="text-lg text-white/80 mb-12 max-w-2xl mx-auto">
            Transform your audio content with AI-powered transcription, summaries, and cover art generation
          </p>

          <div className="space-x-4">
            <Link href="/sign-up">
              <Button size="lg" className="bg-white text-primary hover:bg-gray-100">
                Get Started
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
                Sign In
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-20">
          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Smart Transcription</h3>
              <p className="text-white/80">
                Automatic transcription with OpenAI Whisper for accurate, professional results
              </p>
            </div>
          </div>

          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">AI Content Generation</h3>
              <p className="text-white/80">
                Generate SEO-optimized titles, compelling summaries, and engaging content
              </p>
            </div>
          </div>

          <div className="text-center">
            <div className="bg-white/10 backdrop-blur-lg rounded-lg p-6">
              <h3 className="text-xl font-semibold text-white mb-4">Cover Art Creation</h3>
              <p className="text-white/80">
                Professional cover art generation with DALL-E AI for stunning visuals
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}