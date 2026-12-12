import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-[560px] flex-col items-center py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-300/30 bg-emerald-300/10">
        <Compass size={26} className="text-emerald-300" />
      </span>
      <p className="label mt-5">404</p>
      <h1 className="mt-1 text-[24px] font-semibold text-white">Страница не найдена</h1>
      <p className="mt-2 text-[12.5px] text-slate-400">
        Возможно, ниша или источник были переименованы. Вернитесь на дашборд и выберите раздел заново.
      </p>
      <Link href="/" className="btn btn-primary mt-5">
        <ArrowLeft size={14} /> На дашборд
      </Link>
    </div>
  );
}
