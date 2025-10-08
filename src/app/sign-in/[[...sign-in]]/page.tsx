import { SignIn } from "@clerk/nextjs";

export default function Page() {
  return (
    <section className="bg-white">
      <div className="lg:grid lg:min-h-screen lg:grid-cols-12">
        <section className="relative flex h-32 items-end bg-gradient-to-r from-primary to-secondary lg:col-span-5 lg:h-full xl:col-span-6">
          <div className="hidden lg:relative lg:block lg:p-12">
            <h2 className="mt-6 text-2xl font-bold text-white sm:text-3xl md:text-4xl">
              Welcome to Audora
            </h2>

            <p className="mt-4 leading-relaxed text-white/90">
              Transform your audio content with AI-powered transcription, summaries, and cover art generation.
            </p>
          </div>
        </section>

        <main
          className="flex items-center justify-center px-8 py-8 sm:px-12 lg:col-span-7 lg:px-16 lg:py-12 xl:col-span-6"
        >
          <div className="max-w-xl lg:max-w-3xl">
            <div className="relative -mt-10 block lg:hidden">
              <h1 className="mt-6 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
                Welcome to Audora
              </h1>

              <p className="mt-4 leading-relaxed text-gray-500">
                Transform your audio content with AI-powered transcription, summaries, and cover art generation.
              </p>
            </div>

            <div className="mt-8">
              <SignIn path="/sign-in" />
            </div>
          </div>
        </main>
      </div>
    </section>
  );
}