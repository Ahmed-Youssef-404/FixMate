import { useRoute, Link } from "wouter";
import { useGetTechnician, useListTechnicianReviews } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, ShieldCheck, MapPin, CheckCircle2, Clock, Calendar, Award } from "lucide-react";

export default function TechnicianProfile() {
  const [, params] = useRoute("/technicians/:id");
  const technicianId = params?.id ? parseInt(params.id) : undefined;

  const { data: tech, isLoading } = useGetTechnician(technicianId!, {
    query: { enabled: !!technicianId }
  });

  const { data: reviews, isLoading: reviewsLoading } = useListTechnicianReviews(technicianId!, {
    query: { enabled: !!technicianId }
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Skeleton className="h-64 rounded-xl mb-8" />
        <Skeleton className="h-40 rounded-xl mb-8" />
      </div>
    );
  }

  if (!tech) return <div className="text-center py-20 text-gray-500">لم يتم العثور على الفني</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Card className="overflow-hidden border-none shadow-md mb-8">
        <div className="h-48 bg-primary relative">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
        </div>
        <CardContent className="p-6 relative pt-0">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="-mt-16 text-center sm:text-right relative">
              <img 
                src={tech.avatarUrl || `https://ui-avatars.com/api/?name=${tech.name}&background=random`} 
                alt={tech.name}
                className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-sm bg-gray-100 mx-auto sm:mx-0"
              />
              {tech.isVerified && (
                <div className="absolute bottom-2 right-2 sm:right-auto sm:left-2 bg-blue-500 rounded-full p-1 border-2 border-white" title="موثق">
                  <ShieldCheck className="h-5 w-5 text-white" />
                </div>
              )}
            </div>
            
            <div className="flex-1 mt-4 sm:mt-2">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    {tech.name}
                  </h1>
                  <p className="text-primary font-medium">{tech.categoryNameAr}</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button size="lg" className="flex-1 sm:flex-none" asChild>
                    <Link href={`/requests/new?technicianId=${tech.id}&categoryId=${tech.categoryId}`}>
                      طلب خدمة
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-6">
                <div className="flex items-center gap-1.5 text-sm bg-gray-50 px-3 py-1.5 rounded-full">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="font-bold text-gray-900">{tech.rating.toFixed(1)}</span>
                  <span className="text-gray-500">({tech.reviewCount} تقييم)</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm bg-gray-50 px-3 py-1.5 rounded-full">
                  <CheckCircle2 className="h-4 w-4 text-gray-400" />
                  <span className="font-bold text-gray-900">{tech.jobCount}</span>
                  <span className="text-gray-500">مهمة مكتملة</span>
                </div>
                {tech.isAvailable ? (
                  <Badge className="bg-green-50 text-green-700 hover:bg-green-100 border-none shadow-none">
                    متاح للعمل
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="bg-gray-100 text-gray-600 hover:bg-gray-200 border-none shadow-none">
                    غير متاح حالياً
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-lg flex items-center gap-2">
                نبذة تعريفية
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="text-gray-600 leading-relaxed">
                {tech.bio || "لا توجد نبذة تعريفية متاحة."}
              </p>
            </CardContent>
          </Card>

          {tech.specialties && tech.specialties.length > 0 && (
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3 border-b border-gray-100">
                <CardTitle className="text-lg">التخصصات الدقيقة</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="flex flex-wrap gap-2">
                  {tech.specialties.map((spec, i) => (
                    <Badge key={i} variant="outline" className="bg-gray-50 border-gray-200 text-gray-700">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-lg">التقييمات والمراجعات</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              {reviewsLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : reviews && reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                      <div className="flex items-center gap-3 mb-2">
                        <img 
                          src={review.customerAvatarUrl || `https://ui-avatars.com/api/?name=${review.customerName}&background=random`} 
                          alt={review.customerName}
                          className="w-10 h-10 rounded-full bg-gray-100"
                        />
                        <div>
                          <div className="font-bold text-gray-900 text-sm">{review.customerName}</div>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <div className="flex">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-3 w-3 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                                />
                              ))}
                            </div>
                            <span>•</span>
                            <span>{new Date(review.createdAt).toLocaleDateString('ar-EG')}</span>
                          </div>
                        </div>
                      </div>
                      {review.comment && (
                        <p className="text-sm text-gray-600 pl-13">{review.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-gray-500 text-sm">لا توجد مراجعات بعد.</div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="pb-3 border-b border-gray-100">
              <CardTitle className="text-lg">معلومات الخدمة</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-0.5">متوسط سرعة الاستجابة</div>
                  <div className="font-bold text-gray-900">{tech.responseTimeMinutes || 30} دقيقة</div>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-0.5">سنوات الخبرة</div>
                  <div className="font-bold text-gray-900">{tech.yearsOfExperience} سنوات</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <Award className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-0.5">سعر المعاينة / الساعة</div>
                  <div className="font-bold text-gray-900">{tech.basePricePerHour} ج.م</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="bg-primary/10 p-2 rounded-lg text-primary">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm text-gray-500 mb-0.5">مناطق التغطية</div>
                  <div className="font-bold text-gray-900 text-sm">
                    {tech.coverageAreas?.join('، ') || tech.city}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {tech.certifications && tech.certifications.length > 0 && (
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="pb-3 border-b border-gray-100">
                <CardTitle className="text-lg">الشهادات والاعتمادات</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-2">
                  {tech.certifications.map((cert, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <ShieldCheck className="h-4 w-4 text-blue-500 mt-0.5" />
                      <span>{cert}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
