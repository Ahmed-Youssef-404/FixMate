import { useState } from "react";
import { 
  useAdminListUsers, 
  useAdminListRequests, 
  useAdminVerifyTechnician,
  useGetPlatformStats,
  getAdminListUsersQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Shield, ShieldAlert, Check, X, Users, Wrench, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const [userRole, setUserRole] = useState<"customer" | "technician" | "admin" | undefined>(undefined);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stats } = useGetPlatformStats();
  const { data: usersData, isLoading: usersLoading } = useAdminListUsers({ role: userRole });
  const { data: requestsData, isLoading: requestsLoading } = useAdminListRequests({});
  
  const verifyTech = useAdminVerifyTechnician();

  const handleVerify = (techId: number) => {
    verifyTech.mutate({ data: { technicianId: techId } as any }, {
      onSuccess: () => {
        toast({ title: "تم التوثيق", description: "تم توثيق الفني بنجاح." });
        queryClient.invalidateQueries({ queryKey: getAdminListUsersQueryKey() });
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">لوحة تحكم الإدارة</h1>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><Users className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-gray-500">العملاء</p>
              <h3 className="text-2xl font-bold">{stats?.totalCustomers || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-orange-100 text-orange-600 rounded-lg"><Wrench className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-gray-500">الفنيين</p>
              <h3 className="text-2xl font-bold">{stats?.totalTechnicians || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-lg"><FileText className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-gray-500">الطلبات المكتملة</p>
              <h3 className="text-2xl font-bold">{stats?.totalCompletedJobs || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-purple-100 text-purple-600 rounded-lg"><Shield className="h-5 w-5" /></div>
            <div>
              <p className="text-sm text-gray-500">متوسط التقييم</p>
              <h3 className="text-2xl font-bold">{stats?.avgRating?.toFixed(1) || 0}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="mb-6 w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
          <TabsTrigger value="users" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3">
            المستخدمين
          </TabsTrigger>
          <TabsTrigger value="requests" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-6 py-3">
            الطلبات
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="users">
          <Card className="border-gray-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 bg-gray-50/50">
              <CardTitle className="text-lg">إدارة المستخدمين</CardTitle>
              <select 
                className="border-gray-200 rounded-md text-sm p-1.5 bg-white"
                onChange={(e) => setUserRole(e.target.value ? (e.target.value as any) : undefined)}
              >
                <option value="">الكل</option>
                <option value="customer">عملاء</option>
                <option value="technician">فنيين</option>
              </select>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الاسم</TableHead>
                    <TableHead>البريد</TableHead>
                    <TableHead>الدور</TableHead>
                    <TableHead>المدينة</TableHead>
                    <TableHead>التاريخ</TableHead>
                    <TableHead className="text-left">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8">جاري التحميل...</TableCell></TableRow>
                  ) : usersData?.data?.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-medium">{u.name}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        <Badge variant={u.role === 'admin' ? 'default' : u.role === 'technician' ? 'secondary' : 'outline'}>
                          {u.role === 'customer' ? 'عميل' : u.role === 'technician' ? 'فني' : 'مدير'}
                        </Badge>
                      </TableCell>
                      <TableCell>{u.city || '-'}</TableCell>
                      <TableCell>{new Date(u.createdAt).toLocaleDateString('ar-EG')}</TableCell>
                      <TableCell className="text-left">
                        {u.role === 'technician' && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-blue-600 border-blue-200 hover:bg-blue-50"
                            onClick={() => handleVerify(u.id)}
                            disabled={verifyTech.isPending}
                          >
                            <Shield className="h-4 w-4 ml-1" /> توثيق
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="requests">
          <Card className="border-gray-200 shadow-sm">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>رقم الطلب</TableHead>
                    <TableHead>الخدمة</TableHead>
                    <TableHead>العنوان</TableHead>
                    <TableHead>المدينة</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requestsLoading ? (
                    <TableRow><TableCell colSpan={6} className="text-center py-8">جاري التحميل...</TableCell></TableRow>
                  ) : requestsData?.data?.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>#{r.id}</TableCell>
                      <TableCell className="font-medium">{r.categoryNameAr}</TableCell>
                      <TableCell>{r.title}</TableCell>
                      <TableCell>{r.city}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{r.status}</Badge>
                      </TableCell>
                      <TableCell>{new Date(r.createdAt).toLocaleDateString('ar-EG')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
