import Header from "@/components/Header";
import MenuRow from "@/components/my/MenuRow";

// F-18 약관 및 정책 (15-G)
export default function TermsPage() {
  return (
    <main className="flex min-h-dvh flex-col">
      <Header back title="약관 및 정책" />
      <div className="px-6 pt-3 pb-8">
        <MenuRow label="서비스 이용약관" href="/my/terms/doc?type=service" />
        <MenuRow label="개인정보 처리방침" strong href="/my/terms/doc?type=privacy" />
        <MenuRow label="개인정보 수집·이용 동의" href="/my/terms/doc?type=collect" />
        <MenuRow label="이벤트·소식 받기 동의" href="/my/terms/doc?type=marketing" />
        <MenuRow label="오픈소스 라이선스" href="/my/terms/doc?type=oss" />
      </div>
    </main>
  );
}
