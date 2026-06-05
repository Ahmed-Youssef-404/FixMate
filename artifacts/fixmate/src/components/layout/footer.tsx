import { Link } from "wouter";
import { Wrench } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white border-t mt-auto">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-2 text-primary font-bold text-2xl mb-4">
              <Wrench className="h-6 w-6" />
              <span>فيكس ميت</span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed max-w-sm">
              منصتك الأولى للخدمات المنزلية الموثوقة. نربطك بأفضل الفنيين المعتمدين في مصر والشرق الأوسط لضمان جودة وأمان خدماتك.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">روابط سريعة</h3>
            <ul className="space-y-4">
              <li><Link href="/" className="text-base text-gray-500 hover:text-primary">الرئيسية</Link></li>
              <li><Link href="/categories" className="text-base text-gray-500 hover:text-primary">جميع الخدمات</Link></li>
              <li><Link href="/register" className="text-base text-gray-500 hover:text-primary">سجل كفني</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">تواصل معنا</h3>
            <ul className="space-y-4">
              <li className="text-base text-gray-500">الدعم الفني: support@fixmate.com</li>
              <li className="text-base text-gray-500">هاتف: +20 123 456 7890</li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-200 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-base text-gray-400">
            &copy; {new Date().getFullYear()} فيكس ميت. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
