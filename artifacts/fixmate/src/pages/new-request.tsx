import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateRequest, useListCategories, getListRequestsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const requestSchema = z.object({
  categoryId: z.number().min(1, "يرجى اختيار الخدمة"),
  title: z.string().min(5, "العنوان قصير جداً"),
  description: z.string().min(10, "الوصف قصير جداً يرجى توضيح المشكلة"),
  city: z.string().min(2, "يرجى إدخال المدينة"),
  address: z.string().optional(),
  preferredDate: z.string().optional()
});

export default function NewRequest() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const searchParams = new URLSearchParams(window.location.search);
  const initialCategoryId = searchParams.get('categoryId') ? parseInt(searchParams.get('categoryId')!) : undefined;

  const { data: categories } = useListCategories();
  const createRequest = useCreateRequest();

  const form = useForm<z.infer<typeof requestSchema>>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      categoryId: initialCategoryId || 0,
      title: "",
      description: "",
      city: "",
      address: "",
      preferredDate: ""
    }
  });

  const onSubmit = (values: z.infer<typeof requestSchema>) => {
    createRequest.mutate({ data: values }, {
      onSuccess: (req) => {
        toast({ title: "تم إرسال الطلب بنجاح", description: "سنقوم بتوصيلك بأفضل الفنيين قريباً." });
        queryClient.invalidateQueries({ queryKey: getListRequestsQueryKey() });
        setLocation(`/requests/${req.id}`);
      },
      onError: () => {
        toast({ title: "خطأ", description: "حدث خطأ أثناء إرسال الطلب", variant: "destructive" });
      }
    });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="bg-gray-50 border-b border-gray-100 pb-6">
          <CardTitle className="text-2xl text-gray-900">طلب خدمة جديدة</CardTitle>
          <CardDescription className="text-gray-500 text-base mt-2">
            يرجى تعبئة تفاصيل المشكلة بدقة ليتمكن الفني من تقديم عرض سعر مناسب.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>الخدمة المطلوبة <span className="text-red-500">*</span></FormLabel>
                    <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value ? field.value.toString() : undefined}>
                      <FormControl>
                        <SelectTrigger className="bg-white">
                          <SelectValue placeholder="اختر الخدمة..." />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {categories?.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>{cat.nameAr}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>عنوان الطلب <span className="text-red-500">*</span></FormLabel>
                    <FormControl>
                      <Input placeholder="مثال: تسريب مياه في حوض الحمام" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>وصف المشكلة <span className="text-red-500">*</span></FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="اشرح المشكلة بالتفصيل..." 
                        className="min-h-[120px] resize-none"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>المدينة <span className="text-red-500">*</span></FormLabel>
                      <FormControl>
                        <Input placeholder="مثال: القاهرة" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="preferredDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>الموعد المفضل</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>العنوان بالتفصيل</FormLabel>
                    <FormControl>
                      <Input placeholder="الشارع، رقم العمارة، الشقة..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <Button type="submit" size="lg" className="w-full sm:w-auto px-8" disabled={createRequest.isPending}>
                  {createRequest.isPending ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> جاري الإرسال...</>
                  ) : "إرسال الطلب"}
                </Button>
              </div>

            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
