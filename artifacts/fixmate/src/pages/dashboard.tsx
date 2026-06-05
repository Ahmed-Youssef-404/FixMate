import { useAuth } from "@/lib/auth";
import { useGetDashboardStats, useListRequests } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ClipboardList, Clock, CheckCircle, Wallet, Star } from "lucide-react";
import { getStatusBadge } from "./requests-list";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  // We use literal type matching here
  const roleType = user?.role === 'admin' ? undefined : (user?.role as 'customer' | 'technician');
  
  const { data: recentRequests, isLoading: requestsLoading } = useListRequests({ 
    role: roleType 
  });

  const isTech = user?.role === 'technician';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">أهلاً بك، {user?.name}</h1>
        <p className="text-gray-500">مرحباً بك في لوحة التحكم الخاصة بك.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {statsLoading ? (
          Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
        ) : (
          <>
            <Card className="border-gray-200 shadow-sm border-r-4 border-r-primary">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">إجمالي الطلبات</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats?.totalRequests || 0}</h3>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-full text-primary">
                    <ClipboardList className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-sm border-r-4 border-r-orange-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">طلبات نشطة</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats?.activeRequests || 0}</h3>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-full text-orange-600">
                    <Clock className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-gray-200 shadow-sm border-r-4 border-r-green-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">طلبات مكتملة</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats?.completedRequests || 0}</h3>
                  </div>
                  <div className="p-3 bg-green-50 rounded-full text-green-600">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {isTech ? (
              <Card className="border-gray-200 shadow-sm border-r-4 border-r-yellow-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">التقييم العام</p>
                      <h3 className="text-3xl font-bold text-gray-900">{stats?.avgRating?.toFixed(1) || '0.0'}</h3>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded-full text-yellow-600">
                      <Star className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-gray-200 shadow-sm border-r-4 border-r-blue-500">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-500 mb-1">قيد الانتظار</p>
                      <h3 className="text-3xl font-bold text-gray-900">{stats?.pendingRequests || 0}</h3>
                    </div>
                    <div className="p-3 bg-blue-50 rounded-full text-blue-600">
                      <Clock className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>

      {/* Recent Activity */}
      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="border-b border-gray-100 bg-gray-50/50 flex flex-row items-center justify-between">
          <CardTitle className="text-xl">أحدث الطلبات</CardTitle>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/requests">عرض الكل</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {requestsLoading ? (
             <div className="p-6 space-y-4">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
             </div>
          ) : recentRequests && recentRequests.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {recentRequests.slice(0, 5).map((req) => (
                <div key={req.id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-gray-900">{req.title}</span>
                      {getStatusBadge(req.status)}
                    </div>
                    <div className="text-sm text-gray-500 flex gap-4">
                      <span>{req.categoryNameAr}</span>
                      <span>{new Date(req.createdAt).toLocaleDateString('ar-EG')}</span>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/requests/${req.id}`}>التفاصيل</Link>
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              لا توجد طلبات حديثة
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
