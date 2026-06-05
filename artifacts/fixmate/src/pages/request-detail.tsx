import { useState, useRef, useEffect } from "react";
import { useRoute } from "wouter";
import { 
  useGetRequest, 
  useListQuotes, 
  useCreateQuote, 
  useAcceptQuote, 
  useRejectQuote,
  useListMessages,
  useSendMessage,
  getListRequestsQueryKey,
  getListQuotesQueryKey,
  getListMessagesQueryKey,
  getGetRequestQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Calendar, Send, Check, X, ShieldCheck, Clock, FileText, Badge, MessageSquare } from "lucide-react";
import { getStatusBadge } from "./requests-list";

const quoteSchema = z.object({
  inspectionPrice: z.coerce.number().min(0, "السعر يجب أن يكون 0 أو أكثر"),
  estimatedRepairPrice: z.coerce.number().min(0, "السعر يجب أن يكون 0 أو أكثر"),
  estimatedArrivalHours: z.coerce.number().min(1, "المدة يجب أن تكون أكبر من 0"),
  estimatedDurationHours: z.coerce.number().min(1, "المدة يجب أن تكون أكبر من 0"),
  notes: z.string().optional()
});

export default function RequestDetail() {
  const [, params] = useRoute("/requests/:id");
  const requestId = params?.id ? parseInt(params.id) : undefined;
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [messageContent, setMessageContent] = useState("");

  const { data: request, isLoading: requestLoading } = useGetRequest(requestId!, {
    query: { enabled: !!requestId }
  });

  const { data: quotes, isLoading: quotesLoading } = useListQuotes(requestId!, {
    query: { enabled: !!requestId }
  });

  const { data: messages, isLoading: messagesLoading } = useListMessages(requestId!, {
    query: { enabled: !!requestId, refetchInterval: 5000 } // Poll every 5s
  });

  const createQuote = useCreateQuote();
  const acceptQuote = useAcceptQuote();
  const rejectQuote = useRejectQuote();
  const sendMessage = useSendMessage();

  const quoteForm = useForm<z.infer<typeof quoteSchema>>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      inspectionPrice: 0,
      estimatedRepairPrice: 0,
      estimatedArrivalHours: 2,
      estimatedDurationHours: 1,
      notes: ""
    }
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (requestLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 space-y-6">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (!request) return <div className="text-center py-20">لم يتم العثور على الطلب</div>;

  const handleSendQuote = (values: z.infer<typeof quoteSchema>) => {
    createQuote.mutate({
      data: { ...values, requestId: request.id } as any // Type override due to path params handling in generated code if needed
    }, {
      onSuccess: () => {
        toast({ title: "تم تقديم العرض بنجاح" });
        queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey(request.id) });
        queryClient.invalidateQueries({ queryKey: getGetRequestQueryKey(request.id) });
        quoteForm.reset();
      }
    });
  };

  const handleAcceptQuote = (quoteId: number) => {
    acceptQuote.mutate({ data: { quoteId } as any }, {
      onSuccess: () => {
        toast({ title: "تم قبول العرض", description: "يمكنك الآن التواصل مع الفني." });
        queryClient.invalidateQueries({ queryKey: getListQuotesQueryKey(request.id) });
        queryClient.invalidateQueries({ queryKey: getGetRequestQueryKey(request.id) });
      }
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageContent.trim()) return;
    
    sendMessage.mutate({
      data: { content: messageContent, requestId: request.id } as any
    }, {
      onSuccess: () => {
        setMessageContent("");
        queryClient.invalidateQueries({ queryKey: getListMessagesQueryKey(request.id) });
      }
    });
  };

  const isCustomer = user?.role === 'customer';
  const hasAcceptedQuote = request.status === 'accepted' || request.status === 'completed';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Request Details & Chat */}
        <div className="lg:col-span-2 space-y-8">
          <Card className="border-gray-200 shadow-sm overflow-hidden">
            <div className="h-2 bg-primary"></div>
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-semibold text-primary">{request.categoryNameAr}</span>
                    <span className="text-gray-300">•</span>
                    <span className="text-sm text-gray-500">#{request.id}</span>
                  </div>
                  <h1 className="text-2xl font-bold text-gray-900">{request.title}</h1>
                </div>
                {getStatusBadge(request.status)}
              </div>

              <div className="bg-gray-50 p-4 rounded-xl text-gray-700 leading-relaxed mb-6">
                <FileText className="h-5 w-5 text-gray-400 mb-2" />
                {request.description}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span>{request.city} {request.address && `- ${request.address}`}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span>تاريخ الطلب: {new Date(request.createdAt).toLocaleDateString('ar-EG')}</span>
                </div>
                {request.preferredDate && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>الموعد المفضل: {new Date(request.preferredDate).toLocaleDateString('ar-EG')}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Chat Panel - Only show if negotiating or accepted */}
          {(request.status === 'negotiating' || hasAcceptedQuote) && (
            <Card className="border-gray-200 shadow-sm flex flex-col h-[500px]">
              <CardHeader className="border-b border-gray-100 py-4 bg-gray-50/50">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" />
                  الرسائل
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                {messagesLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-12 w-2/3 rounded-xl rounded-tr-sm" />
                    <Skeleton className="h-12 w-2/3 rounded-xl rounded-tl-sm mr-auto" />
                  </div>
                ) : messages && messages.length > 0 ? (
                  messages.map((msg) => {
                    const isMe = msg.senderId === user?.id;
                    return (
                      <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                        <span className="text-xs text-gray-400 mb-1 mx-1">{msg.senderName}</span>
                        <div className={`px-4 py-2 rounded-2xl max-w-[80%] ${
                          isMe 
                            ? 'bg-primary text-primary-foreground rounded-tl-sm' 
                            : 'bg-gray-100 text-gray-800 rounded-tr-sm'
                        }`}>
                          {msg.content}
                        </div>
                        <span className="text-[10px] text-gray-400 mt-1 mx-1">
                          {new Date(msg.createdAt).toLocaleTimeString('ar-EG', {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-gray-500 py-10 text-sm">
                    لا توجد رسائل. ابدأ المحادثة الآن.
                  </div>
                )}
                <div ref={messagesEndRef} />
              </CardContent>
              <CardFooter className="border-t border-gray-100 p-3 bg-white">
                <form onSubmit={handleSendMessage} className="flex gap-2 w-full">
                  <Input 
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder="اكتب رسالتك هنا..." 
                    className="flex-1 bg-gray-50 border-transparent focus-visible:ring-1"
                  />
                  <Button type="submit" size="icon" disabled={!messageContent.trim() || sendMessage.isPending}>
                    <Send className="h-4 w-4 rotate-180" />
                  </Button>
                </form>
              </CardFooter>
            </Card>
          )}
        </div>

        {/* Right Column: Quotes & Actions */}
        <div className="space-y-6">
          {isCustomer && !hasAcceptedQuote && (
            <>
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                عروض الأسعار <Badge variant="secondary" className="font-normal">{quotes?.length || 0}</Badge>
              </h2>
              
              {quotesLoading ? (
                <Skeleton className="h-48 rounded-xl" />
              ) : quotes && quotes.length > 0 ? (
                <div className="space-y-4">
                  {quotes.map((quote) => (
                    <Card key={quote.id} className={`border-gray-200 shadow-sm ${quote.status === 'accepted' ? 'border-green-500 bg-green-50/30' : ''}`}>
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                          <div className="flex items-center gap-3">
                            <img 
                              src={quote.technicianAvatarUrl || `https://ui-avatars.com/api/?name=${quote.technicianName}&background=random`} 
                              alt={quote.technicianName}
                              className="w-10 h-10 rounded-full border border-gray-200"
                            />
                            <div>
                              <div className="font-bold text-gray-900 text-sm">{quote.technicianName}</div>
                              <div className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                ★ {quote.technicianRating?.toFixed(1) || 'جديد'}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div className="space-y-2 text-sm text-gray-600 mb-5">
                          <div className="flex justify-between">
                            <span>سعر المعاينة:</span>
                            <span className="font-bold text-gray-900">{quote.inspectionPrice} ج.م</span>
                          </div>
                          <div className="flex justify-between">
                            <span>السعر التقديري:</span>
                            <span className="font-bold text-gray-900">{quote.estimatedRepairPrice} ج.م</span>
                          </div>
                          <div className="flex justify-between text-xs pt-2">
                            <span>الوقت للوصول: {quote.estimatedArrivalHours} ساعات</span>
                            <span>مدة العمل: {quote.estimatedDurationHours} ساعات</span>
                          </div>
                        </div>

                        {quote.notes && (
                          <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded mb-4">
                            "{quote.notes}"
                          </div>
                        )}

                        {request.status === 'pending' || request.status === 'negotiating' ? (
                          <Button 
                            className="w-full" 
                            onClick={() => handleAcceptQuote(quote.id)}
                            disabled={acceptQuote.isPending}
                          >
                            قبول العرض
                          </Button>
                        ) : null}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="bg-gray-50 border-dashed border-gray-200">
                  <CardContent className="p-8 text-center text-gray-500 text-sm">
                    في انتظار تقديم الفنيين لعروضهم...
                  </CardContent>
                </Card>
              )}
            </>
          )}

          {!isCustomer && request.status === 'pending' && (
            <Card className="border-gray-200 shadow-sm sticky top-24">
              <CardHeader className="bg-gray-50 border-b border-gray-100 py-4">
                <CardTitle className="text-lg">تقديم عرض سعر</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <Form {...quoteForm}>
                  <form onSubmit={quoteForm.handleSubmit(handleSendQuote)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={quoteForm.control}
                        name="inspectionPrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs">سعر المعاينة (ج.م)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={quoteForm.control}
                        name="estimatedRepairPrice"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs">التكلفة التقريبية (ج.م)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={quoteForm.control}
                        name="estimatedArrivalHours"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs">وقت الوصول (ساعة)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={quoteForm.control}
                        name="estimatedDurationHours"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs">مدة العمل (ساعة)</FormLabel>
                            <FormControl>
                              <Input type="number" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={quoteForm.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">ملاحظات إضافية</FormLabel>
                          <FormControl>
                            <Textarea className="resize-none h-20 text-sm" placeholder="أي تفاصيل تود إضافتها للعميل..." {...field} />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={createQuote.isPending}>
                      تقديم العرض
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          )}

          {hasAcceptedQuote && request.acceptedQuote && (
            <Card className="border-green-200 shadow-sm bg-green-50/10">
              <CardHeader className="border-b border-green-100 py-4 bg-green-50/50">
                <CardTitle className="text-lg text-green-800 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  العرض المقبول
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="flex items-center gap-3 mb-4">
                  <img 
                    src={request.acceptedQuote.technicianAvatarUrl || `https://ui-avatars.com/api/?name=${request.acceptedQuote.technicianName}&background=random`} 
                    alt={request.acceptedQuote.technicianName}
                    className="w-12 h-12 rounded-full border-2 border-white shadow-sm"
                  />
                  <div>
                    <div className="font-bold text-gray-900">{request.acceptedQuote.technicianName}</div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      الفني المعين للمهمة
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-gray-600 bg-white p-3 rounded-lg border border-green-100">
                  <div className="flex justify-between">
                    <span>التكلفة التقريبية:</span>
                    <span className="font-bold text-gray-900">{request.acceptedQuote.estimatedRepairPrice} ج.م</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function CheckCircle2(props: any) {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
}
