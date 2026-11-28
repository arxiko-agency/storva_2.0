import storvaLogo from "@/assets/storva-logo.png";

export function Brand() {
  return <img src={storvaLogo} alt="STORVA" width={1425} height={260} draggable={false} decoding="async" className="h-7 w-auto select-none object-contain" />;
}
