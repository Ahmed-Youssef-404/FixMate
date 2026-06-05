import { useState } from "react";
import { useListCategories, useListTopTechnicians, useGetPlatformStats } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Star, ShieldCheck, MapPin, Wrench, Briefcase } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [searchCity, setSearchCity] = useState("");
  const [searchCategory, setSearchCategory] = useState("");
  const [, setLocation] = useLocation();

  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const { data: topTechnicians, isLoading: isLoadingTechnicians } = useListTopTechnicians({ limit: 4 });
  const { data: stats } = useGetPlatformStats();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchCategory) {
      setLocation(`/categories/${searchCategory}?city=${searchCity}`);
    } else {
      setLocation(`/categories?city=${searchCity}`);
    }
  };

  return (
    <div className="flex flex-col gap-16 pb-16">
      {/* Hero Section */}
      <section className="bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-6 leading-tight">
              أفضل الفنيين لخدماتك المنزلية، <span className="text-secondary">بين يديك</span>
            </h1>
            <p className="text-lg sm:text-xl text-primary-foreground/80 mb-10">
              منصة فيكس ميت تضمن لك فنيين معتمدين وموثوقين لحل جميع أعطال منزلك بكل سهولة وأمان.
            </p>
            
            <Card className="p-2 bg-white/95 backdrop-blur shadow-xl border-none">
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
                <div className="flex-1">
                  <Select onValueChange={setSearchCategory}>
                    <SelectTrigger className="h-12 border-0 bg-transparent text-lg shadow-none focus:ring-0">
                      <SelectValue placeholder="اختر الخدمة..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>{cat.nameAr}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-px bg-gray-200 hidden md:block my-2"></div>
                <div className="flex-1 flex items-center px-3">
                  <MapPin className="text-gray-400 mr-2 h-5 w-5" />
                  <Input 
                    placeholder="المدينة (مثال: القاهرة)" 
                    className="h-12 border-0 bg-transparent text-lg shadow-none focus-visible:ring-0 px-0"
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                  />
                </div>
                <Button type="submit" size="lg" className="h-12 px-8 text-lg font-bold">
                  <Search className="ml-2 h-5 w-5" /> ابحث الآن
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { label: "فني معتمد", value: stats?.totalTechnicians || "500+", icon: Briefcase },
            { label: "عميل سعيد", value: stats?.totalCustomers || "10K+", icon: Star },
            { label: "خدمة منجزة", value: stats?.totalCompletedJobs || "25K+", icon: Wrench },
            { label: "مدينة مغطاة", value: stats?.citiesCovered || "12", icon: MapPin },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center p-6 bg-white rounded-2xl shadow-sm border border-gray-100">
              <stat.icon className="h-8 w-8 text-secondary mb-3" />
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm font-medium text-gray-500">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">خدماتنا</h2>
            <p className="text-gray-500">اختر من بين مجموعة واسعة من الخدمات المنزلية</p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/categories">عرض الكل &larr;</Link>
          </Button>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {isLoadingCategories ? (
            Array(10).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
          ) : (
            categories?.map((cat) => (
              <Link key={cat.id} href={`/categories/${cat.id}`}>
                <Card className="hover:border-primary hover:shadow-md transition-all cursor-pointer h-full border-gray-100 group">
                  <CardContent className="p-6 flex flex-col items-center text-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-primary/5 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <Wrench className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{cat.nameAr}</h3>
                      <p className="text-xs text-gray-500 mt-1">{cat.technicianCount} فني متاح</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* Top Technicians */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">فنيون نثق بهم</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">أعلى الفنيين تقييماً في منصتنا، تم التحقق من هوياتهم وخبراتهم لضمان راحة بالك.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {isLoadingTechnicians ? (
               Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)
            ) : (
              topTechnicians?.map((tech) => (
                <Card key={tech.id} className="overflow-hidden hover:shadow-lg transition-all border-none shadow-sm">
                  <div className="h-32 bg-primary/10 relative">
                    {tech.isVerified && (
                      <Badge className="absolute top-3 right-3 bg-white text-primary border-none shadow-sm flex items-center gap-1">
                        <ShieldCheck className="h-3 w-3" /> موثق
                      </Badge>
                    )}
                  </div>
                  <CardContent className="p-5 pt-0 relative">
                    <div className="flex justify-center -mt-12 mb-3">
                      <img 
                        src={tech.avatarUrl || `https://ui-avatars.com/api/?name=${tech.name}&background=random`} 
                        alt={tech.name}
                        className="w-24 h-24 rounded-full border-4 border-white object-cover bg-gray-100"
                      />
                    </div>
                    <div className="text-center mb-4">
                      <h3 className="font-bold text-lg text-gray-900">{tech.name}</h3>
                      <p className="text-primary font-medium text-sm">{tech.categoryNameAr}</p>
                    </div>
                    
                    <div className="flex items-center justify-center gap-4 text-sm text-gray-600 mb-5">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="font-bold text-gray-900">{tech.rating.toFixed(1)}</span>
                        <span>({tech.reviewCount})</span>
                      </div>
                      <div className="w-1 h-1 rounded-full bg-gray-300"></div>
                      <div>{tech.yearsOfExperience} سنوات خبرة</div>
                    </div>

                    <div className="flex justify-between items-center text-sm font-medium pt-4 border-t border-gray-100">
                      <span className="text-gray-500 flex items-center gap-1"><MapPin className="h-4 w-4"/> {tech.city}</span>
                      <span className="text-gray-900">{tech.basePricePerHour} ج.م / ساعة</span>
                    </div>

                    <Button className="w-full mt-4" variant="outline" asChild>
                      <Link href={`/technicians/${tech.id}`}>عرض الملف</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
