import Link from "next/link";
import { Mascot } from "@/components/kids-ui/Mascot";
import { Icon3D } from "@/components/kids-ui/Icon3D";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6">
      <Mascot size={140} mood="sleepy" />
      <p className="text-2xl font-bold">Ôi, không tìm thấy trò chơi này.</p>
      <Link href="/" className="kid-btn grid h-24 w-24 place-items-center rounded-full bg-white text-5xl shadow-lg" aria-label="Về nhà">
        <Icon3D e="🏠" />
      </Link>
    </div>
  );
}
