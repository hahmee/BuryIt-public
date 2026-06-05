export default function FullscreenLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='min-h-screen bg-[#0a0a0a] supports-[height:100dvh]:min-h-dvh'>
      {children}
    </div>
  );
}
