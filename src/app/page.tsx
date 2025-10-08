import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Play, Sparkles, Upload, Edit3, Download, Shield, Clock, Zap, Users, Star, ArrowRight } from "lucide-react";

export default async function HomePage() {
  const user = await currentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg"></div>
              <span className="text-2xl font-bold text-gray-900">Audora</span>
            </div>
            <div className="hidden md:flex items-center space-x-6">
              <Link href="#features" className="text-gray-600 hover:text-gray-900">Fitur</Link>
              <Link href="#how-it-works" className="text-gray-600 hover:text-gray-900">Cara Kerja</Link>
              <Link href="#pricing" className="text-gray-600 hover:text-gray-900">Harga</Link>
              <Link href="/sign-in" className="text-gray-600 hover:text-gray-900">Masuk</Link>
              <Link href="/sign-up">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  Mulai Gratis
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center">
            <Badge className="mb-6 bg-blue-100 text-blue-800 hover:bg-blue-100">
              Dipercaya 500+ podcaster di seluruh dunia
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Ubah Audio Menjadi Podcast Profesional dengan AI
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
              Audora menyederhanakan workflow podcast Anda dengan transkripsi bertenaga AI, optimasi SEO, dan generator cover art yang menakjubkan. Dari rekaman hingga terpublikasi dalam hitungan menit.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/sign-up">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white text-lg px-8 py-6 h-auto">
                  Mulai Buat Gratis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="text-lg px-8 py-6 h-auto border-gray-300 text-gray-700 hover:bg-gray-50">
                <Play className="mr-2 h-5 w-5" />
                Tonton Demo
              </Button>
            </div>
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span>Tanpa kartu kredit</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span>Siap dalam 5 menit</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                <span>14 hari uji coba gratis</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Semua yang Anda butuhkan untuk mempublikasikan podcast lebih cepat
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Platform all-in-one dengan AI canggih untuk menghemat waktu Anda
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                  <Upload className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Transkripsi Berbasis AI</h3>
                <p className="text-gray-600 leading-relaxed">
                  Upload audio Anda dan dapatkan transkrip akurat yang bisa diedit secara otomatis. Mendukung berbagai bahasa dan identifikasi pembicara.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
                  <Sparkles className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Generasi Konten Cerdas</h3>
                <p className="text-gray-600 leading-relaxed">
                  Hasilkan judul teroptimasi SEO, deskripsi menarik, dan catatan episode yang memukau dengan AI canggih kami.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-6">
                  <Zap className="h-6 w-6 text-pink-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Pembuat Cover Art AI</h3>
                <p className="text-gray-600 leading-relaxed">
                  Buat artwork podcast yang menakjubkan menggunakan AI. Pilih dari berbagai gaya atau kustomisasi dengan prompt sendiri.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
                  <Edit3 className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Editor Bebas Gangguan</h3>
                <p className="text-gray-600 leading-relaxed">
                  Antarmuka seperti Google Docs dengan editing real-time dan sidebar alat AI untuk penciptaan konten yang mulus.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-6">
                  <Download className="h-6 w-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Ekspor Satu Klik</h3>
                <p className="text-gray-600 leading-relaxed">
                  Download transkrip dalam TXT/PDF dan cover art dalam PNG/JPG. Siap untuk semua platform podcast utama.
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-6">
                  <Shield className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">Penyimpanan Cloud Aman</h3>
                <p className="text-gray-600 leading-relaxed">
                  File audio dan konten yang dihasilkan disimpan dengan aman menggunakan keamanan tingkat perusahaan dan backup.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Dari rekaman hingga terpublikasi dalam 4 langkah sederhana
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Proses yang dipermudah untuk mempercepat workflow podcast Anda
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                1
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Upload Audio</h3>
              <p className="text-gray-600">
                Seret dan lepas file audio atau rekam langsung. Kami mendukung MP3, WAV, dan semua format utama.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-purple-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                2
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Sihir AI</h3>
              <p className="text-gray-600">
                AI kami secara otomatis mentranskrip audio dan menghasilkan judul, ringkasan, dan saran cover art.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-pink-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                3
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Edit & Kustomisasi</h3>
              <p className="text-gray-600">
                Sempurnakan konten Anda di editor bebas gangguan. Sempurnakan transkrip dan kustomisasi aset yang dihasilkan AI.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-green-600 text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                4
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Publikasi & Berbagi</h3>
              <p className="text-gray-600">
                Ekspor aset siap-profesional dan publikasi langsung ke platform podcast favorit Anda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Disukai podcaster di seluruh dunia
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg bg-white">
              <CardContent className="p-8">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "Audora memotong waktu produksi podcast saya hingga 70%. Transkripsi AI-nya sangat akurat dan generator cover art-nya ajaib!"
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-full mr-4"></div>
                  <div>
                    <p className="font-bold text-gray-900">Sarah Chen</p>
                    <p className="text-gray-600">Tech Talk Daily</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white">
              <CardContent className="p-8">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "Sebagai podcaster solo, Audora telah mengubah segalanya. Dari menghabiskan berjam-jam untuk setiap episode menjadi kurang dari 30 menit."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-full mr-4"></div>
                  <div>
                    <p className="font-bold text-gray-900">Marcus Rodriguez</p>
                    <p className="text-gray-600">Startup Stories</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg bg-white">
              <CardContent className="p-8">
                <div className="flex mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">
                  "Saran judul SEO telah melipatgandakan download podcast saya. Ini alat yang saya harap saya miliki ketika memulai podcasting."
                </p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gray-200 rounded-full mr-4"></div>
                  <div>
                    <p className="font-bold text-gray-900">Emily Watson</p>
                    <p className="text-gray-600">True Crime Insider</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 bg-white">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Harga sederhana dan transparan
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Pilih plan yang sesuai dengan kebutuhan podcast Anda
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <Card className="border-2 border-gray-200 bg-white hover:border-blue-300 transition-colors">
              <CardContent className="p-8">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Gratis</h3>
                <p className="text-gray-600 mb-6">Mulai dengan paket gratis selamanya</p>
                <div className="text-3xl font-bold text-gray-900 mb-6">
                  Rp 0<span className="text-base font-normal text-gray-600">/bulan</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">2 jam transkripsi audio/bulan</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">5 generasi cover art AI/bulan</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Fitur ekspor dasar</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Dukungan komunitas</span>
                  </li>
                </ul>
                <Button variant="outline" className="w-full border-gray-300 text-gray-700 hover:bg-gray-50">
                  Mulai Gratis
                </Button>
              </CardContent>
            </Card>

            {/* Pro Plan */}
            <Card className="border-2 border-blue-500 bg-blue-50 shadow-xl transform scale-105">
              <CardContent className="p-8">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-bold text-gray-900">Pro</h3>
                  <Badge className="bg-blue-600 text-white">Populer</Badge>
                </div>
                <p className="text-gray-600 mb-6">Semua yang Anda butuhkan untuk berkembang</p>
                <div className="text-3xl font-bold text-gray-900 mb-6">
                  Rp 429.000<span className="text-base font-normal text-gray-600">/bulan</span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">10 jam transkripsi audio/bulan</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">50 generasi cover art AI/bulan</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Generasi konten AI lanjutan</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Dukungan prioritas</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Branding kustom</span>
                  </li>
                </ul>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                  Mulai Uji Coba
                </Button>
              </CardContent>
            </Card>

            {/* Enterprise Plan */}
            <Card className="border-2 border-gray-200 bg-white hover:border-purple-300 transition-colors">
              <CardContent className="p-8">
                <h3 className="text-xl font-bold text-gray-900 mb-2">Enterprise</h3>
                <p className="text-gray-600 mb-6">Untuk jaringan podcast profesional</p>
                <div className="text-3xl font-bold text-gray-900 mb-6">
                  Kustom<span className="text-base font-normal text-gray-600"></span>
                </div>
                <ul className="space-y-3 mb-8">
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Transkripsi tanpa batas</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Generasi AI tanpa batas</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Solusi white-label</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Manajer akun dedicated</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-3 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">Akses API</span>
                  </li>
                </ul>
                <Button variant="outline" className="w-full border-gray-300 text-gray-700 hover:bg-gray-50">
                  Hubungi Sales
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-br from-blue-600 to-purple-600">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Siap mengubah workflow podcast Anda?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Bergabunglah dengan ribuan podcaster yang menghemat berjam-jam setiap minggu dengan platform bertenaga AI Audora.
          </p>
          <Link href="/sign-up">
            <Button size="lg" className="bg-white hover:bg-gray-100 text-blue-600 text-lg px-8 py-6 h-auto">
              Mulai Perjalanan Podcast Anda Gratis Hari Ini
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <p className="text-white/80 mt-4">
            Berhenti membuang waktu untuk produksi podcast. Biarkan AI menangani pekerjaan berat sementara Anda fokus menciptakan konten yang amazing.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg"></div>
                <span className="text-xl font-bold text-white">Audora</span>
              </div>
              <p className="text-sm text-gray-400">
                Platform penerbitan podcast bertenaga AI yang membantu kreator menyederhanakan workflow mereka dari audio hingga konten yang diterbitkan.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Produk</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#features" className="hover:text-white">Fitur</Link></li>
                <li><Link href="#pricing" className="hover:text-white">Harga</Link></li>
                <li><Link href="#" className="hover:text-white">Blog</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-white">Dokumentasi</Link></li>
                <li><Link href="#" className="hover:text-white">Komunitas</Link></li>
                <li><Link href="#" className="hover:text-white">Kontak</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-white">Kebijakan Privasi</Link></li>
                <li><Link href="#" className="hover:text-white">Syarat Layanan</Link></li>
                <li><Link href="#" className="hover:text-white">Kebijakan Cookie</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 Audora. Semua hak dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}