type BookingDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BookingDetailPage({ params }: BookingDetailPageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-semibold text-[#1C1917]">Booking</h1>
        <p className="mt-2 text-[#78716C]">Booking id: {id}</p>
      </div>
    </div>
  );
}
