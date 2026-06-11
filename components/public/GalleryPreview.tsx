const galleryItems = [
  "Przed / po koloryzacji",
  "Tonowanie i połysk",
  "Naturalne rozświetlenie",
  "Metamorfoza koloru",
];

export default function GalleryPreview() {
  return (
    <section className="bg-[#efe2dc]/70">
      <div className="studio-shell py-16">
        <div className="max-w-2xl">
          <p className="studio-eyebrow">Galeria</p>
          <h2 className="studio-heading mt-2 text-3xl">Miejsce na efekty przed i po</h2>
          <p className="studio-copy mt-3 text-sm">
            Galeria jest przygotowana pod zdjęcia realizacji. Na tym etapie pokazujemy eleganckie miejsca zastępcze.
          </p>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
          {galleryItems.map((item, index) => (
            <div
              className="flex aspect-[4/5] items-end rounded-2xl border border-white/70 bg-[#fffdf8]/65 p-4 shadow-[0_18px_44px_rgba(74,55,43,0.08)]"
              key={item}
            >
              <div>
                <p className="text-4xl font-semibold text-[#b8965e]/45">0{index + 1}</p>
                <p className="mt-2 text-sm font-semibold text-[#332b27]">{item}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
