import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useListTechnicians, useGetCategory } from "@workspace/api-client-react";
import type { ListTechniciansSortBy } from "@workspace/api-client-react/src/generated/api.schemas";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, MapPin, ShieldCheck, CheckCircle2, Clock } from "lucide-react";

export default function CategoryDetail() {
  const [, params] = useRoute("/categories/:id");
  const [, setLocation] = useLocation();
  const categoryId = params?.id ? parseInt(params.id) : undefined;
  
  const [sortBy, setSortBy] = useState<ListTechniciansSortBy>("rating");

  const { data: category, isLoading: isCategoryLoading } = useGetCategory(categoryId!, {
    query: { enabled: !!categoryId }
  });

  const { data: technicians, isLoading: isTechsLoading } = useListTechnicians({
    categoryId,
    sortBy
  }, { query: { enabled: !!categoryId } });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          {isCategoryLoading ? (
            <Skeleton className="h-10 w-64 mb-2" />
          ) : (
            <h1 className="text-3xl font-bold text-gray-900">{category?.nameAr}</h1>
          )}
          <p className="text-gray-500">اختر من بين أفضل الفنيين المتاحين</p>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">ترتيب حسب:</span>
          <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
            <SelectTrigger className="w-48 bg-white">
              <SelectValue placeholder="الترتيب" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating">الأعلى تقييماً</SelectItem>
              <SelectItem value="experience">الأكثر خبرة</SelectItem>
              <SelectItem value="price">الأقل سعراً</SelectItem>
              <SelectItem value="responseTime">الأسرع استجابة</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {isTechsLoading ? (
          Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)
        ) : (
          technicians?.map((tech) => (
            <Card key={tech.id} className="overflow-hidden border-gray-200">
              <CardContent className="p-0">
                <div className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <img 
                      src={tech.avatarUrl || `https://ui-avatars.com/api/?name=${tech.name}&background=random`} 
                      alt={tech.name}
                      className="w-16 h-16 rounded-full object-cover border border-gray-100"
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg text-gray-900 flex items-center gap-1">
                            {tech.name}
                            {tech.isVerified && <ShieldCheck className="h-4 w-4 text-blue-500" />}
                          </h3>
                          <div className="flex items-center gap-1 text-sm text-gray-600 mt-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="font-bold text-gray-900">{tech.rating.toFixed(1)}</span>
                            <span>({tech.reviewCount} مراجعة)</span>
                          </div>
                        </div>
                        {tech.isAvailable ? (
                          <Badge className="bg-green-50 text-green-700 hover:bg-green-100 border-green-200 flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> متاح
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-gray-500">
                            غير متاح
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-sm text-gray-600 mb-6 bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Briefcase className="h-4 w-4 text-gray-400" />
                      <span>{tech.yearsOfExperience} سنوات خبرة</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span>{tech.city}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <span>استجابة: {tech.responseTimeMinutes || 30} دقيقة</span>
                    </div>
                    <div className="flex items-center gap-2 font-medium text-gray-900">
                      <span>يبدأ من: {tech.basePricePerHour} ج.م/س</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-4 border-t border-gray-100 flex gap-3">
                  <Button variant="outline" className="flex-1 bg-white" onClick={() => setLocation(`/technicians/${tech.id}`)}>
                    عرض الملف
                  </Button>
                  <Button className="flex-1" onClick={() => setLocation(`/requests/new?technicianId=${tech.id}&categoryId=${categoryId}`)}>
                    طلب خدمة
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function Briefcase(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
}
