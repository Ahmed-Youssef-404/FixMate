import { useListRequests } from "@workspace/api-client-react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Calendar, Wrench, MessageSquare, AlertCircle } from "lucide-react";
import type { ServiceRequestStatus } from "@workspace/api-client-react/src/generated/api.schemas";

export const getStatusBadge = (status: ServiceRequestStatus) => {
  switch (status) {
    case 'pending': return <Badge className="bg-orange-100 text-orange-800 hover:bg-orange-100 border-none shadow-none">قيد الانتظار</Badge>;
    case 'negotiating': return <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-none shadow-none">يتم التفاوض</Badge>;
    case 'accepted': return <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-none shadow-none">تم القبول</Badge>;
    case 'completed': return <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100 border-none shadow-none">مكتمل</Badge>;
    case 'rejected':
    case 'cancelled': return <Badge variant="destructive" className="border-none shadow-none">ملغي</Badge>;
    default: return <Badge variant="outline">{status}</Badge>;
  }
};

export default function RequestsList() {
  const { user } = useAuth();
  // Role matches the literal union: "customer" | "technician"
  const userRoleLiteral = user?.role === 'admin' ? undefined : (user?.role as "customer" | "technician");
  
  const { data: requests, isLoading } = useListRequests({
    role: userRoleLiteral
  });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {user?.role === 'technician' ? 'الطلبات المتاحة' : 'طلباتي'}
          </h1>
          <p className="text-gray-500">
            {user?.role === 'technician' ? 'تصفح طلبات العملاء في تخصصك' : 'تابع حالة طلباتك وعروض الأسعار'}
          </p>
        </div>
        {user?.role === 'customer' && (
          <Button asChild>
            <Link href="/requests/new">طلب خدمة جديدة</Link>
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)
        ) : requests && requests.length > 0 ? (
          requests.map((req) => (
            <Card key={req.id} className="hover:border-primary/50 transition-colors border-gray-200 shadow-sm">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded">#{req.id}</span>
                      <span className="text-sm font-semibold text-primary">{req.categoryNameAr}</span>
                      {getStatusBadge(req.status)}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{req.title}</h3>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4" />
                        <span>{req.city}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(req.createdAt).toLocaleDateString('ar-EG')}</span>
                      </div>
                      {user?.role === 'technician' && req.customerName && (
                        <div className="flex items-center gap-1.5">
                          <Wrench className="h-4 w-4" />
                          <span>العميل: {req.customerName}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end gap-4 min-w-[140px]">
                    <div className="text-left w-full">
                      <div className="text-xs text-gray-500 mb-1">عروض الأسعار</div>
                      <div className="font-bold text-gray-900 text-xl">{req.quoteCount || 0}</div>
                    </div>
                    <Button variant="outline" className="w-full md:w-auto" asChild>
                      <Link href={`/requests/${req.id}`}>
                        عرض التفاصيل
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-200">
            <AlertCircle className="mx-auto h-10 w-10 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">لا توجد طلبات</h3>
            <p className="text-gray-500 mb-4">لم تقم بإنشاء أي طلبات خدمة حتى الآن.</p>
            {user?.role === 'customer' && (
              <Button asChild>
                <Link href="/requests/new">اطلب الآن</Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
